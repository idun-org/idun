import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq } from 'drizzle-orm'
import { randomUUID } from 'node:crypto'
import { createLocalJWKSet, jwtVerify } from 'jose'
import { calculatePKCECodeChallenge } from 'openid-client'
import { createIdunAuth } from '../src/lib/server/auth-core'
import { readConfig } from '../src/lib/server/config'
import * as schema from '../src/lib/server/db/schema'

const databaseUrl = process.env.IDUN_TEST_DATABASE_URL
const suite = databaseUrl ? describe : describe.skip
suite('Idun accounts and OIDC against isolated PostgreSQL', () => {
  const connection = postgres(databaseUrl!, { max: 3, onnotice: () => {} })
  const db = drizzle(connection, { schema })
  const origin = 'http://localhost:4174'
  const config = readConfig({ IDUN_ORIGIN: origin, IDUN_ENVIRONMENT: 'test', DATABASE_URL: databaseUrl, BETTER_AUTH_SECRET: 'test-auth-secret-with-at-least-32-characters', IDUN_PAIRWISE_SECRET: 'test-pairwise-secret-with-at-least-32-characters', IDUN_RELEASE_IDENTITY_CLAIMS: 'true' })
  const mail: string[] = []
  const auth = createIdunAuth(db, config, async (_email, url) => { mail.push(url) }, true)
  const email = `oidc-${randomUUID()}@idun.example`
  const password = 'Synthetic-password-12345'
  let cookie = ''
  let userId = ''
  let first: { client_id: string, client_secret?: string }
  let second: { client_id: string, client_secret?: string }
  const cookies = (response: Response) => response.headers.getSetCookie().map((entry) => entry.split(';')[0]).join('; ')
  async function request(path: string, body?: unknown, signedIn = true) {
    return auth.handler(new Request(path.startsWith('http') ? path : `${origin}/api/auth${path}`, {
      method: body === undefined ? 'GET' : 'POST', headers: { Origin: origin, ...(signedIn ? { Cookie: cookie } : {}), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    }))
  }
  async function register(host: string) {
    return auth.api.adminCreateOAuthClient({ headers: new Headers({ Cookie: cookie }), body: { client_name: host, redirect_uris: [`https://${host}/auth/idun/callback`], scope: 'openid idun:identity', subject_type: 'pairwise', require_pkce: true, skip_consent: false, metadata: { idunIdentityAllowed: true }, grant_types: ['authorization_code'], token_endpoint_auth_method: 'client_secret_basic' } })
  }
  async function authorize(client: typeof first, scopes = 'openid', nonce = randomUUID()) {
    const verifier = randomUUID() + randomUUID()
    const query = new URLSearchParams({ client_id: client.client_id, redirect_uri: client === first ? 'https://indlaeg.example/auth/idun/callback' : 'https://vionio.example/auth/idun/callback', response_type: 'code', scope: scopes, state: 'test-state', nonce, code_challenge_method: 'S256', code_challenge: await calculatePKCECodeChallenge(verifier) })
    const response = await request(`/oauth2/authorize?${query}`)
    expect(response.status).toBe(302)
    const location = new URL(response.headers.get('location')!, origin)
    return { verifier, nonce, location, query }
  }
  async function grant(client: typeof first, scopes?: string) {
    const flow = await authorize(client, scopes)
    if (flow.location.searchParams.has('code')) return { ...flow, code: flow.location.searchParams.get('code')!, redirect: flow.location.origin + flow.location.pathname }
    expect(flow.location.pathname).toBe('/consent')
    const consent = await request('/oauth2/consent', { accept: true, oauth_query: flow.location.search.slice(1) })
    expect(consent.status).toBe(200)
    const data = await consent.json()
    const callback = new URL(data.url ?? data.redirect_uri)
    const code = callback.searchParams.get('code')!
    expect(code).toBeTruthy()
    return { ...flow, code, redirect: callback.origin + callback.pathname }
  }
  async function exchange(client: typeof first, code: string, verifier: string, redirect: string) {
    return auth.handler(new Request(`${origin}/api/auth/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: `Basic ${btoa(`${client.client_id}:${client.client_secret}`)}` }, body: new URLSearchParams({ grant_type: 'authorization_code', code, code_verifier: verifier, redirect_uri: redirect }) }))
  }
  beforeAll(async () => { await db.delete(schema.rateLimit) })
  afterAll(async () => {
    if (userId) await db.delete(schema.user).where(eq(schema.user.id, userId))
    if (first) await db.delete(schema.oauthClient).where(eq(schema.oauthClient.clientId, first.client_id))
    if (second) await db.delete(schema.oauthClient).where(eq(schema.oauthClient.clientId, second.client_id))
    await connection.end()
  })
  test('registration requires email confirmation and rejects incorrect passwords', async () => {
    const response = await request('/sign-up/email', { email, password, name: 'OIDC test', callbackURL: `${origin}/account` }, false)
    expect(response.status).toBe(200)
    userId = (await response.json()).user.id
    expect((await request('/sign-in/email', { email, password }, false)).status).toBe(403)
    expect(mail.length).toBe(1)
    const confirmed = await request(mail[0]!, undefined, false)
    expect([200, 302]).toContain(confirmed.status)
    cookie = cookies(confirmed)
    expect(cookie).toContain('session_token')
    first = await register('indlaeg.example')
    second = await register('vionio.example')
    expect((await request('/sign-in/email', { email, password: 'wrong-password-123' }, false)).status).toBe(401)
  })
  test('a valid code issues signed tokens and scoped UserInfo with a pairwise subject', async () => {
    const flow = await grant(first)
    const response = await exchange(first, flow.code, flow.verifier, flow.redirect)
    expect(response.status).toBe(200)
    const tokens = await response.json()
    const jwks = await (await request('/jwks')).json()
    const { payload } = await jwtVerify(tokens.id_token, createLocalJWKSet(jwks), { issuer: origin, audience: first.client_id })
    expect(payload.nonce).toBe(flow.nonce)
    expect(payload.sub).not.toBe(userId)
    expect(payload.identity_verified).toBeUndefined()
    expect(Object.keys(payload).sort()).toEqual(['acr', 'at_hash', 'aud', 'exp', 'iat', 'iss', 'nonce', 'sub'])
    expect(tokens.access_token.split('.')).toHaveLength(1)
    const userinfo = await auth.handler(new Request(`${origin}/api/auth/oauth2/userinfo`, { headers: { Authorization: `Bearer ${tokens.access_token}` } }))
    const claims = await userinfo.json()
    expect(claims.sub).toBe(payload.sub)
    expect(claims.email_verified).toBeUndefined()
    expect(Object.keys(claims)).toEqual(['sub'])
    expect(claims.identity_verified).toBeUndefined()
    expect((await exchange(first, flow.code, flow.verifier, flow.redirect)).status).toBe(400)
  })
  test('the same account gets a different subject on the second application', async () => {
    const firstFlow = await grant(first)
    const a = await (await exchange(first, firstFlow.code, firstFlow.verifier, firstFlow.redirect)).json()
    const secondFlow = await grant(second)
    const b = await (await exchange(second, secondFlow.code, secondFlow.verifier, secondFlow.redirect)).json()
    const jwks = createLocalJWKSet(await (await request('/jwks')).json())
    const claimsA = (await jwtVerify(a.id_token, jwks, { issuer: origin, audience: first.client_id })).payload
    const claimsB = (await jwtVerify(b.id_token, jwks, { issuer: origin, audience: second.client_id })).payload
    expect(claimsA.sub).not.toBe(claimsB.sub)
  })
  test('identity scopes require verification; a continuation flag cannot bypass it', async () => {
    const flow = await authorize(first, 'openid idun:identity')
    expect(flow.location.pathname).toBe('/verify')
    const continued = await request('/oauth2/continue', { postLogin: true, oauth_query: flow.location.search.slice(1) })
    expect((await continued.json()).url).toContain('/verify?')
  })
  test('synthetic test metadata only releases identity claims with scope and consent', async () => {
    await db.insert(schema.identityVerification).values({ id: randomUUID(), userId, provider: 'altid', credentialType: 'eu.europa.ec.eudi.pid.1', environment: 'test', status: 'verified', verifiedAt: new Date(), expiresAt: new Date(Date.now() + 600000), assurance: 'synthetic-test-fixture' })
    const flow = await grant(first, 'openid idun:identity')
    const tokens = await (await exchange(first, flow.code, flow.verifier, flow.redirect)).json()
    const jwks = createLocalJWKSet(await (await request('/jwks')).json())
    const { payload } = await jwtVerify(tokens.id_token, jwks, { issuer: origin, audience: first.client_id })
    expect(payload.identity_verified).toBe(true)
    expect(payload.identity_environment).toBe('test')
    const info = await auth.handler(new Request(`${origin}/api/auth/oauth2/userinfo`, { headers: { Authorization: `Bearer ${tokens.access_token}` } }))
    expect((await info.json()).identity_verified).toBe(true)
    expect(JSON.stringify(payload)).not.toContain('full_name')
  })
  test('rejects wrong PKCE, unregistered redirects, changed signed queries and public registration', async () => {
    const flow = await grant(second)
    expect((await exchange(second, flow.code, 'wrong-verifier-that-is-at-least-43-characters-long', flow.redirect)).status).toBe(400)
    const invalid = await authorize(first)
    invalid.query.set('redirect_uri', 'https://evil.example/callback')
    const badRedirect = await request(`/oauth2/authorize?${invalid.query}`)
    expect(badRedirect.headers.get('location') ?? '').not.toContain('evil.example')
    const tampered = new URLSearchParams(invalid.location.search)
    tampered.set('redirect_uri', 'https://evil.example/callback')
    expect((await request('/oauth2/consent', { accept: true, oauth_query: tampered.toString() })).status).toBe(400)
    expect((await request('/oauth2/register', { redirect_uris: ['https://evil.example/callback'] }, false)).status).toBe(403)
    expect((await request('/oauth2/create-client', { redirect_uris: ['https://evil.example/callback'] })).status).toBe(404)
  })
  test('rejects correlating claim requests and clients that bypass pairwise registration defaults', async () => {
    const flow = await authorize(first)
    for (const [key, value] of [['scope', 'openid email'], ['scope', 'openid profile'], ['claims', JSON.stringify({ userinfo: { email: null } })], ['max_age', '0'], ['resource', origin]]) {
      const query = new URLSearchParams(flow.query)
      query.set(key!, value!)
      expect((await request(`/oauth2/authorize?${query}`)).status).toBe(400)
    }
    for (const patch of [{ subjectType: 'public' }, { requirePKCE: false }, { skipConsent: true }, { enableEndSession: true }, { backchannelLogoutUri: 'https://indlaeg.example/logout' }]) {
      try {
        await db.update(schema.oauthClient).set(patch).where(eq(schema.oauthClient.clientId, first.client_id))
        expect((await request(`/oauth2/authorize?${flow.query}`)).status).toBe(400)
      } finally {
        await db.update(schema.oauthClient).set({ subjectType: 'pairwise', requirePKCE: true, skipConsent: false, enableEndSession: false, backchannelLogoutUri: null }).where(eq(schema.oauthClient.clientId, first.client_id))
      }
    }
  })
  test('revocation and expiry invalidate opaque access tokens', async () => {
    const flow = await grant(first)
    const tokens = await (await exchange(first, flow.code, flow.verifier, flow.redirect)).json()
    const revoked = await auth.handler(new Request(`${origin}/api/auth/oauth2/revoke`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: `Basic ${btoa(`${first.client_id}:${first.client_secret}`)}` }, body: new URLSearchParams({ token: tokens.access_token, token_type_hint: 'access_token' }) }))
    expect(revoked.status).toBe(200)
    const info = () => auth.handler(new Request(`${origin}/api/auth/oauth2/userinfo`, { headers: { Authorization: `Bearer ${tokens.access_token}` } }))
    expect((await info()).status).toBe(401)
    const next = await grant(first)
    const expired = await (await exchange(first, next.code, next.verifier, next.redirect)).json()
    await db.update(schema.oauthAccessToken).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(schema.oauthAccessToken.userId, userId))
    expect((await auth.handler(new Request(`${origin}/api/auth/oauth2/userinfo`, { headers: { Authorization: `Bearer ${expired.access_token}` } }))).status).toBe(401)
  })
  test('old profile grants fail closed at UserInfo and introspection is unavailable', async () => {
    const flow = await grant(first)
    const tokens = await (await exchange(first, flow.code, flow.verifier, flow.redirect)).json()
    const info = () => auth.handler(new Request(`${origin}/api/auth/oauth2/userinfo`, { headers: { Authorization: `Bearer ${tokens.access_token}` } }))
    expect((await info()).status).toBe(200)
    for (const patch of [{ scopes: ['openid', 'email'] }, { scopes: ['openid'], requestedUserInfoClaims: ['name'] }]) {
      await db.update(schema.oauthAccessToken).set(patch).where(eq(schema.oauthAccessToken.clientId, first.client_id))
      expect((await info()).status).toBe(401)
    }
    const introspection = await auth.handler(new Request(`${origin}/api/auth/oauth2/introspect`, { method: 'POST', headers: {
      'Content-Type': 'application/x-www-form-urlencoded', Authorization: `Basic ${btoa(`${first.client_id}:${first.client_secret}`)}`
    }, body: new URLSearchParams({ token: tokens.access_token }) }))
    expect(introspection.status).toBe(404)
  })
  test('signing keys persist across auth-instance restart', async () => {
    const before = await (await request('/jwks')).json()
    const restarted = createIdunAuth(db, config, async () => {})
    const after = await (await restarted.handler(new Request(`${origin}/api/auth/jwks`))).json()
    expect(after.keys.map((key: { kid: string }) => key.kid)).toEqual(before.keys.map((key: { kid: string }) => key.kid))
  })
  test('sign-out removes the authenticated session', async () => {
    expect((await request('/sign-out', {})).status).toBe(200)
    expect(await (await request('/get-session')).json()).toBeNull()
  })

})
