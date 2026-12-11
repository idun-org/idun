import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { eq } from 'drizzle-orm'
import { oauthProviderOpenIdConfigMetadata } from '@better-auth/oauth-provider'
import { createRelyingParty, type CookieJar } from '../packages/relying-party/src/server'
import { createIdunAuth } from '../src/lib/server/auth-core'
import { readConfig } from '../src/lib/server/config'
import * as schema from '../src/lib/server/db/schema'
const databaseUrl = process.env.IDUN_TEST_DATABASE_URL
const suite = databaseUrl ? describe : describe.skip
suite('relying-party discovery, validated code exchange and local session', () => {
  const connection = postgres(databaseUrl!, { max: 3, onnotice: () => {} })
  const db = drizzle(connection, { schema })
  const origin = 'http://localhost:4176'
  const appOrigin = 'http://127.0.0.1:4177'
  const mail: string[] = []
  const config = readConfig({ IDUN_ORIGIN: origin, IDUN_ENVIRONMENT: 'test', DATABASE_URL: databaseUrl, BETTER_AUTH_SECRET: 'test-auth-secret-with-at-least-32-characters', IDUN_PAIRWISE_SECRET: 'test-pairwise-secret-with-at-least-32-characters', IDUN_RELEASE_IDENTITY_CLAIMS: 'true' })
  const auth = createIdunAuth(db, config, async (_email, url) => { mail.push(url) }, true)
  const values = new Map<string, string>()
  const cookies: CookieJar = { get: (name) => values.get(name), set: (name, value) => { values.set(name, value) }, delete: (name) => { values.delete(name) } }
  let tamperIdToken = false
  let cookie = ''
  let userId = ''
  let clientId = ''
  let rp: ReturnType<typeof createRelyingParty>
  const server = createServer(async (req, res) => {
    try {
      const buffers: Buffer[] = []
      for await (const chunk of req) buffers.push(Buffer.from(chunk))
      const headers = new Headers()
      for (const [name, value] of Object.entries(req.headers)) if (value) headers.set(name, Array.isArray(value) ? value.join(', ') : value)
      const request = new Request(`${origin}${req.url}`, { method: req.method, headers, ...(['GET', 'HEAD'].includes(req.method!) ? {} : { body: Buffer.concat(buffers) }) })
      let response = req.url === '/.well-known/openid-configuration' ? await oauthProviderOpenIdConfigMetadata(auth)(request) : await auth.handler(request)
      if (tamperIdToken && req.url === '/api/auth/oauth2/token' && response.ok) {
        const data = await response.json()
        data.id_token = data.id_token.slice(0, -6) + 'AAABBB'
        response = Response.json(data)
      }
      res.statusCode = response.status
      response.headers.forEach((value, name) => { if (name !== 'set-cookie') res.setHeader(name, value) })
      const setCookies = response.headers.getSetCookie()
      if (setCookies.length) res.setHeader('set-cookie', setCookies)
      res.end(Buffer.from(await response.arrayBuffer()))
    } catch { res.statusCode = 500
 res.end('Test server failed') }
  })
  beforeAll(async () => {
    await connection.unsafe(await readFile(new URL('../packages/relying-party/migrations/0001_idun_rp.sql', import.meta.url), 'utf8'))
    await db.delete(schema.rateLimit)
    const signup = await auth.api.signUpEmail({ body: { email: `rp-${randomUUID()}@idun.example`, name: 'RP fixture', password: 'Synthetic-password-12345' } })
    userId = signup.user.id
    const verified = await auth.handler(new Request(mail[0]!))
    cookie = verified.headers.getSetCookie().map((entry) => entry.split(';')[0]).join('; ')
    const client = await auth.api.adminCreateOAuthClient({ headers: new Headers({ Cookie: cookie }), body: { client_name: 'RP fixture', redirect_uris: [`${appOrigin}/idun-test/callback`], scope: 'openid idun:identity', subject_type: 'pairwise', require_pkce: true, skip_consent: false, token_endpoint_auth_method: 'client_secret_basic', metadata: { idunIdentityAllowed: true } } })
    clientId = client.client_id
    rp = createRelyingParty({ application: 'example', origin: appOrigin, issuer: origin, clientId, clientSecret: client.client_secret!, databaseUrl: databaseUrl!, requireIdentity: true })
    await db.insert(schema.identityVerification).values({ id: randomUUID(), userId, provider: 'altid', credentialType: 'eu.europa.ec.eudi.pid.1', environment: 'test', status: 'verified', verifiedAt: new Date(), expiresAt: new Date(Date.now() + 600000), assurance: 'synthetic-test-fixture' })
    await new Promise<void>((resolve, reject) => { server.once('error', reject)
 server.listen(4176, '127.0.0.1', resolve) })
  })
  afterAll(async () => {
    if (rp) { await rp.signOut(new Request(`${appOrigin}/idun-test/logout`, { method: 'POST', headers: { Origin: appOrigin } }), cookies)
 await rp.close() }
    await new Promise<void>((resolve) => server.close(() => resolve()))
    if (userId) await db.delete(schema.user).where(eq(schema.user.id, userId))
    if (clientId) await db.delete(schema.oauthClient).where(eq(schema.oauthClient.clientId, clientId))
    await connection`DELETE FROM idun_rp_profile WHERE application = 'example' AND issuer = ${origin}`
    await connection.end()
  })
  async function callback() {
    const authorization = await rp.start(new Request(`${appOrigin}/idun-test/login`, { method: 'POST', headers: { Origin: appOrigin } }), cookies)
    const response = await fetch(authorization, { headers: { Cookie: cookie }, redirect: 'manual' })
    const location = new URL(response.headers.get('location')!, origin)
    if (location.searchParams.has('code')) return location
    expect(location.pathname).toBe('/consent')
    const consent = await fetch(`${origin}/api/auth/oauth2/consent`, { method: 'POST', headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ accept: true, oauth_query: location.search.slice(1) }) })
    const result = await consent.json()
    return new URL(result.url)
  }
  test('discovers Idun, verifies the ID token and creates a test-only local profile', async () => {
    const url = await callback()
    await rp.complete(url, cookies)
    const profile = await rp.profile(cookies)
    expect(profile?.name).toBe('Idun user')
    expect(profile?.verified).toBe(true)
    expect(profile?.environment).toBe('test')
    expect(profile?.id).not.toBe(userId)
    await expect(rp.complete(url, cookies)).rejects.toThrow()
  })
  test('a second sign-in reuses the issuer/subject profile without matching email', async () => {
    const previous = await rp.profile(cookies)
    await rp.complete(await callback(), cookies)
    expect((await rp.profile(cookies))?.id).toBe(previous?.id)
  })
  test('rejects an ID token whose signature has been changed', async () => {
    const url = await callback()
    tamperIdToken = true
    try { await expect(rp.complete(url, cookies)).rejects.toThrow() } finally { tamperIdToken = false }
  })
  test('rejects changed state and untrusted POST origins', async () => {
    const url = await callback()
    url.searchParams.set('state', 'changed')
    await expect(rp.complete(url, cookies)).rejects.toThrow()
    await expect(rp.start(new Request(`${appOrigin}/idun-test/login`, { method: 'POST', headers: { Origin: 'https://evil.example' } }), cookies)).rejects.toThrow()
  })
})
