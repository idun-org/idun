import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq } from 'drizzle-orm'
import { calculatePKCECodeChallenge, randomPKCECodeVerifier, randomNonce, randomState } from 'openid-client'
import { createLocalJWKSet, jwtVerify } from 'jose'
import { makeSignature } from 'better-auth/crypto'
import { personaService } from '../src/lib/server/personas'
import { createIdunAuth } from '../src/lib/server/auth-core'
import { readConfig } from '../src/lib/server/config'
import * as schema from '../src/lib/server/db/schema'

const databaseUrl = process.env.IDUN_TEST_DATABASE_URL
const suite = databaseUrl ? describe : describe.skip
suite('pairwise staging identities and claim privacy — pinned Better Auth', () => {
  const issuer = 'https://idun.staging.example'
  const hosts = ['indlaeg.staging.example', 'vionio.staging.example']
  const connection = postgres(databaseUrl!, { max: 3, onnotice: () => {} })
  const db = drizzle(connection, { schema })
  const mail: string[] = []
  const config = readConfig({ IDUN_ORIGIN: issuer, IDUN_ENVIRONMENT: 'test', DATABASE_URL: databaseUrl,
    BETTER_AUTH_SECRET: 'test-auth-secret-with-at-least-32-characters', IDUN_PAIRWISE_SECRET: 'test-pairwise-secret-with-at-least-32-characters', IDUN_RELEASE_IDENTITY_CLAIMS: 'true' })
  let auth = createIdunAuth(db, config, async (_email, url) => { mail.push(url) }, true)
  const email = `pairwise-${randomUUID()}@idun.example`
  const password = 'Synthetic-pairwise-password-12345'
  const clients: { client_id: string, client_secret?: string, callback: string }[] = []
  let configurationPassed = false
  let verificationPassed = false
  let userId = ''
  let cookie = ''
  const outstanding: { token: string, sub: string }[] = []
  const personas: { id: string, principalId: string, label: string }[] = []
  const runs: { host: string, persona: number, round: number, kid: string, iss: string, sub: string, userInfoSub: string, accessTokenOpaque: boolean, idTokenKeys: string[], userInfoKeys: string[] }[] = []
  const cookieHeader = (response: Response) => response.headers.getSetCookie().map((entry) => entry.split(';')[0]).join('; ')
  const allowedClaims = new Set(['iss', 'sub', 'aud', 'exp', 'iat', 'nonce', 'acr', 'at_hash',
    'identity_verified', 'identity_provider', 'identity_environment'])
  async function selectFixturePrincipal(principalId: string) {
    // Test-only broker boundary: native sessions, never a public minting endpoint.
    const context = await auth.$context
    const session = await context.internalAdapter.createSession(principalId)
    cookie = `${context.authCookies.sessionToken.name}=${encodeURIComponent(`${session.token}.${await makeSignature(session.token, config.secret!)}`)}`
    expect((await auth.api.getSession({ headers: new Headers({ Cookie: cookie }) }))?.user.id).toBe(principalId)
  }
  async function request(path: string, body?: unknown) {
    return auth.handler(new Request(path.startsWith('https:') ? path : `${issuer}/api/auth${path}`, {
      method: body === undefined ? 'GET' : 'POST', headers: { Origin: issuer, Cookie: cookie, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    }))
  }
  beforeAll(async () => {
    await db.delete(schema.rateLimit)
    const signup = await auth.api.signUpEmail({ body: { email, password, name: 'Synthetic privacy account' } })
    userId = signup.user.id
    cookie = cookieHeader(await request(mail[0]!))
    expect(cookie.includes('session_token')).toBe(true)
    // Synthetic minimized verification metadata only. No CPR or wallet proof is persisted.
    await db.insert(schema.identityVerification).values({ id: randomUUID(), userId, provider: 'altid', credentialType: 'eu.europa.ec.eudi.pid.1',
      environment: 'test', status: 'verified', verifiedAt: new Date(), expiresAt: new Date(Date.now() + 600000), assurance: 'synthetic-privacy-fixture' })
    for (const label of ['Personal', 'Community']) personas.push(await personaService(db).create(userId, label))
    for (const host of hosts) {
      const callback = `https://${host}/idun-test/callback`
      const client = await auth.api.adminCreateOAuthClient({ headers: new Headers({ Cookie: cookie }), body: {
        client_name: host, redirect_uris: [callback], scope: 'openid idun:identity',
        subject_type: 'pairwise', require_pkce: true, skip_consent: false, grant_types: ['authorization_code'],
        token_endpoint_auth_method: 'client_secret_basic', metadata: { idunIdentityAllowed: true, environment: 'test' }
      } })
      clients.push({ ...client, callback })
    }
  })
  afterAll(async () => {
    for (const client of clients) await db.delete(schema.oauthClient).where(eq(schema.oauthClient.clientId, client.client_id))
    for (const persona of personas) await db.delete(schema.user).where(eq(schema.user.id, persona.principalId))
    if (userId) await db.delete(schema.user).where(eq(schema.user.id, userId))
    await connection.end()
  })
  test('pinned packages and admin registration require pairwise subjects and PKCE', async () => {
    const authPackage = JSON.parse(await readFile(new URL('../node_modules/better-auth/package.json', import.meta.url), 'utf8'))
    const providerPackage = JSON.parse(await readFile(new URL('../node_modules/@better-auth/oauth-provider/package.json', import.meta.url), 'utf8'))
    const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
    expect(authPackage.version).toBe('1.7.30')
    expect(providerPackage.version).toBe('1.7.30')
    expect(manifest.dependencies['better-auth']).toBe('1.7.30')
    expect(manifest.dependencies['@better-auth/oauth-provider']).toBe('1.7.30')
    expect(manifest.patchedDependencies['@better-auth/oauth-provider@1.7.30']).toBeDefined()
    const discovery = await (await request(`${issuer}/.well-known/openid-configuration`)).json()
    expect(discovery.subject_types_supported).toEqual(['pairwise'])
    expect(discovery.claims_parameter_supported).toBe(false)
    expect(discovery.scopes_supported.sort()).toEqual(['idun:identity', 'openid'])
    for (const claim of ['sid', 'auth_time', 'name', 'email', 'identity_verified_at', 'identity_expires_at']) expect(discovery.claims_supported).not.toContain(claim)
    expect(clients[0]!.client_id === clients[1]!.client_id).toBe(false)
    expect(clients[0]!.client_secret === clients[1]!.client_secret).toBe(false)
    for (const client of clients) {
      const [stored] = await db.select().from(schema.oauthClient).where(eq(schema.oauthClient.clientId, client.client_id))
      expect(stored?.subjectType).toBe('pairwise')
      expect(stored?.requirePKCE).toBe(true)
      expect(stored?.skipConsent).toBe(false)
      expect(stored?.redirectUris).toEqual([client.callback])
    }
    // A client cannot request a resource to obtain a JWT access token with an internal subject.
    for (const resource of [issuer, 'https://unregistered-resource.example']) {
      const client = clients[0]!
      const query = new URLSearchParams({ client_id: client.client_id, redirect_uri: client.callback, response_type: 'code', scope: 'openid',
        code_challenge_method: 'S256', code_challenge: await calculatePKCECodeChallenge(randomPKCECodeVerifier()), resource })
      const response = await request(`/oauth2/authorize?${query}`)
      const location = response.headers.get('location')
      expect(response.status >= 400 || !!(location && new URL(location, issuer).searchParams.has('error'))).toBe(true)
    }
    configurationPassed = true
  })
  test('persona principals contain no owner profile and cannot become private account owners', async () => {
    expect(personas).toHaveLength(2)
    for (const persona of personas) {
      const [principal] = await db.select().from(schema.user).where(eq(schema.user.id, persona.principalId))
      expect(principal?.email).toEndWith('@personas.invalid')
      expect(principal?.name).toBe('Idun persona')
      expect(principal?.email).not.toContain(email)
      await expect(personaService(db).create(persona.principalId, 'Nested')).rejects.toThrow()
      expect((await request('/sign-in/magic-link', { email: principal!.email })).status).toBe(400)
    }
    // Restrict, rather than orphan active persona principals on owner deletion.
    await expect(Promise.resolve(db.delete(schema.user).where(eq(schema.user.id, userId)))).rejects.toThrow()
  })
  test('two personas of one verified owner stay distinct across services, sessions, restarts and signing-key rotation', async () => {
    for (const round of [1, 2]) {
      if (round === 2) {
        await db.update(schema.jwks).set({ expiresAt: new Date(Date.now() - 1000) })
        auth = createIdunAuth(db, config, async () => {}, true)
      }
      for (const [personaIndex, persona] of personas.entries()) {
        await selectFixturePrincipal(persona.principalId)
        for (const client of clients) {
          const verifier = randomPKCECodeVerifier()
          const nonce = randomNonce()
          const state = randomState()
          const query = new URLSearchParams({ client_id: client.client_id, redirect_uri: client.callback, response_type: 'code', scope: 'openid idun:identity',
            state, nonce, code_challenge_method: 'S256', code_challenge: await calculatePKCECodeChallenge(verifier) })
          expect(query.has('resource')).toBe(false)
          const authorization = await request(`/oauth2/authorize?${query}`)
          expect(authorization.status).toBe(302)
          let destination = new URL(authorization.headers.get('location')!, issuer)
          if (destination.pathname === '/consent') {
            const consent = await request('/oauth2/consent', { accept: true, oauth_query: destination.search.slice(1) })
            expect(consent.status).toBe(200)
            destination = new URL((await consent.json()).url)
          }
          expect(destination.origin + destination.pathname).toBe(client.callback)
          expect(destination.searchParams.get('state')).toBe(state)
          const tokenResponse = await auth.handler(new Request(`${issuer}/api/auth/oauth2/token`, { method: 'POST', headers: {
            'Content-Type': 'application/x-www-form-urlencoded', Authorization: `Basic ${btoa(`${client.client_id}:${client.client_secret}`)}`
          }, body: new URLSearchParams({ grant_type: 'authorization_code', code: destination.searchParams.get('code')!, code_verifier: verifier, redirect_uri: client.callback }) }))
          expect(tokenResponse.status).toBe(200)
          const tokens = await tokenResponse.json()
          expect(tokens.token_type.toLowerCase()).toBe('bearer')
          expect(typeof tokens.access_token).toBe('string')
          expect(tokens.access_token.length >= 32).toBe(true)
          expect(tokens.access_token.includes('.')).toBe(false)
          const jwks = createLocalJWKSet(await (await request('/jwks')).json())
          const { payload, protectedHeader } = await jwtVerify(tokens.id_token, jwks, { issuer, audience: client.client_id })
          expect(payload.nonce).toBe(nonce)
          const response = await auth.handler(new Request(`${issuer}/api/auth/oauth2/userinfo`, { headers: { Authorization: `Bearer ${tokens.access_token}` } }))
          expect(response.status).toBe(200)
          const userInfo = await response.json()
          if (round === 1) outstanding.push({ token: tokens.access_token, sub: payload.sub! })
          expect(userInfo.sub).toBe(payload.sub)
          expect(payload.iss).toBe(issuer)
          expect(payload.identity_verified).toBe(true)
          expect(userInfo.identity_verified).toBe(true)
          expect(payload.identity_environment).toBe('test')
          expect(userInfo.identity_environment).toBe('test')
          for (const claims of [payload, userInfo]) {
            expect(Object.keys(claims).every((key) => allowedClaims.has(key))).toBe(true)
            for (const internal of [userId, email, 'Synthetic privacy account', ...personas.flatMap((p) => [p.id, p.principalId, p.label])]) expect(JSON.stringify(claims)).not.toContain(internal)
            expect(Object.keys(claims).some((key) => /cpr|personal_administrative_number|vp_token|mdoc|presentation|raw.*proof|user_?id/i.test(key))).toBe(false)
            expect(/\b\d{6}-\d{4}\b/.test(JSON.stringify(claims))).toBe(false)
          }
          for (const internal of [userId, ...personas.map((p) => p.principalId)]) expect(JSON.stringify(tokens)).not.toContain(internal)
          runs.push({ host: new URL(client.callback).host, persona: personaIndex, round, kid: protectedHeader.kid!, iss: payload.iss!, sub: payload.sub!, userInfoSub: userInfo.sub,
            accessTokenOpaque: !tokens.access_token.includes('.'), idTokenKeys: Object.keys(payload).sort(), userInfoKeys: Object.keys(userInfo).sort() })
        }
      }
    }
    for (const host of hosts) for (const persona of [0, 1]) {
      const appRuns = runs.filter((run) => run.host === host && run.persona === persona)
      expect(appRuns).toHaveLength(2)
      expect(appRuns[0]!.iss).toBe(appRuns[1]!.iss)
      expect(appRuns[0]!.sub).toBe(appRuns[1]!.sub)
      expect(appRuns[0]!.kid).not.toBe(appRuns[1]!.kid)
    }
    expect(new Set(runs.filter((run) => run.round === 1).map((run) => run.sub)).size).toBe(4)
    // A later persona session (or provider restart) cannot change an older grant.
    for (const grant of outstanding) {
      const response = await auth.handler(new Request(`${issuer}/api/auth/oauth2/userinfo`, { headers: { Cookie: cookie, Authorization: `Bearer ${grant.token}` } }))
      expect(response.status).toBe(200)
      expect((await response.json()).sub).toBe(grant.sub)
    }
    verificationPassed = true
  }, 30000)
  test('records sanitized evidence without access tokens, secrets, internal IDs or proofs', async () => {
    expect(runs).toHaveLength(8)
    expect(configurationPassed && verificationPassed).toBe(true)
    const evidence = { generatedAt: new Date().toISOString(), environment: 'isolated-local-integration-test', syntheticAccountCount: 1, personaCount: 2, personaSelection: 'test-only internal session fixture; production broker not implemented',
      callbackHostsAreSynthetic: true, issuer, betterAuth: '1.7.30', oauthProvider: '1.7.30', registration: 'adminCreateOAuthClient',
      realAltIdCredentialUsed: false, liveInlaggBankIdChanged: false,
      checks: { stableIssuerAndSubjectPerApplication: true, differentSubjectsAcrossApplications: true, differentSubjectsAcrossPersonasOnSameApplication: true, stableAcrossRestartAndSigningKeyRotation: true, noDefaultProfileSessionOrVerificationTimestamps: true, opaqueAccessTokensOnly: true, unregisteredResourcesCannotRequestJwtAccessTokens: true,
        noInternalIdInTokenResponsesDecodedIdTokensOrUserInfo: true, noCprOrRawAltIdProofInClaims: true }, runs }
    const serialized = JSON.stringify(evidence, null, 2) + '\n'
    expect(serialized.includes(userId)).toBe(false)
    expect(clients.some((client) => serialized.includes(client.client_secret!))).toBe(false)
    if (process.env.IDUN_WRITE_VALIDATION_EVIDENCE === 'true') {
      const directory = new URL('../docs/validation/', import.meta.url)
      await mkdir(directory, { recursive: true })
      await writeFile(new URL('pairwise-staging.json', directory), serialized)
    }
  })
})
