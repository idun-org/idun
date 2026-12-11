import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { randomUUID } from 'node:crypto'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq } from 'drizzle-orm'
import { calculatePKCECodeChallenge, randomPKCECodeVerifier } from 'openid-client'
import { createIdunAuth } from '../src/lib/server/auth-core'
import { readConfig } from '../src/lib/server/config'
import { signedOAuthQuery } from '../src/lib/server/oauth-query'
import { identityPath } from '../src/lib/identity-ui'
import * as schema from '../src/lib/server/db/schema'
import { load as loadShell } from '../src/routes/+layout.server'

const databaseUrl = process.env.IDUN_TEST_DATABASE_URL
const suite = databaseUrl ? describe : describe.skip
suite('identity navigation with real signed Better Auth requests', () => {
  const origin = 'http://localhost:4195'
  const connection = postgres(databaseUrl!, { max: 2, onnotice: () => {} })
  const db = drizzle(connection, { schema })
  const config = readConfig({ IDUN_ORIGIN: origin, IDUN_ENVIRONMENT: 'test', DATABASE_URL: databaseUrl,
    BETTER_AUTH_SECRET: 'navigation-auth-secret-with-at-least-32-characters', IDUN_PAIRWISE_SECRET: 'navigation-pairwise-secret-with-at-least-32-characters' })
  const mail: string[] = []
  const auth = createIdunAuth(db, config, async (_email, url) => { mail.push(url) }, true)
  const email = `navigation-${randomUUID()}@idun.example`
  const callback = 'https://indlaeg.staging.example/idun-test/callback'
  let userId = ''
  let cookie = ''
  let clientId = ''
  let signed = ''
  const cookies = (response: Response) => response.headers.getSetCookie().map(value => value.split(';')[0]).join('; ')
  const request = (path: string, body?: unknown, session = cookie) => auth.handler(new Request(new URL(path, `${origin}/api/auth/`), {
    method: body === undefined ? 'GET' : 'POST', headers: { Origin: origin, Cookie: session, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  }))
  beforeAll(async () => {
    const signup = await auth.api.signUpEmail({ body: { email, password: 'Synthetic-navigation-password-2026', name: 'Navigation test account' } })
    userId = signup.user.id
    cookie = cookies(await request(mail[0]!))
    const client = await auth.api.adminCreateOAuthClient({ headers: new Headers({ Cookie: cookie }), body: {
      client_name: 'Indlæg navigation test', redirect_uris: [callback], scope: 'openid idun:identity', subject_type: 'pairwise', require_pkce: true,
      skip_consent: false, grant_types: ['authorization_code'], token_endpoint_auth_method: 'client_secret_basic', metadata: { idunIdentityAllowed: true }
    } })
    clientId = client.client_id
    const query = new URLSearchParams({ client_id: clientId, redirect_uri: callback, response_type: 'code', scope: 'openid',
      state: randomUUID(), nonce: randomUUID(), code_challenge_method: 'S256', code_challenge: await calculatePKCECodeChallenge(randomPKCECodeVerifier()) })
    const response = await request(`oauth2/authorize?${query}`, undefined, '')
    const login = new URL(response.headers.get('location')!, origin)
    expect(login.pathname).toBe('/sign-in')
    signed = await signedOAuthQuery(login, auth)
    expect(signed).toContain('sig=')
  })
  afterAll(async () => {
    if (clientId) await db.delete(schema.oauthClient).where(eq(schema.oauthClient.clientId, clientId))
    if (userId) await db.delete(schema.user).where(eq(schema.user.id, userId))
    await connection.end()
  })
  test('navigation and language changes preserve signed authority and exact callback', async () => {
    for (const route of ['/sign-in', '/create-account', '/auth/reset', '/auth/resume', '/verify']) {
      for (const lang of ['da', 'en'] as const) {
        const url = new URL(identityPath(route, signed, lang), origin)
        const verified = await signedOAuthQuery(url, auth)
        expect(verified).toBe(signed)
        expect(url.searchParams.get('lang')).toBe(lang)
        expect(new URLSearchParams(verified).get('redirect_uri')).toBe(callback)
      }
    }
    const tampered = new URL(identityPath('/sign-in', signed, 'da'), origin)
    tampered.searchParams.set('redirect_uri', 'https://attacker.example/callback')
    await expect(signedOAuthQuery(tampered, auth)).rejects.toThrow()
  })
  test('website switching uses a real session without disclosing the private account in shared layout data', async () => {
    const session = await auth.api.getSession({ headers: new Headers({ Cookie: cookie }) })
    expect(session?.user.id).toBe(userId)
    const shell = async (path: string, value: typeof session) => {
      const headers: Record<string, string> = {}
      const data = await loadShell({ locals: { user: value?.user ?? null, session: value?.session ?? null }, url: new URL(path, origin), setHeaders: (value: Record<string, string>) => Object.assign(headers, value) } as never)
      expect(headers['cache-control']).toBe('private, no-store')
      expect(JSON.stringify(data)).not.toContain(userId)
      expect(JSON.stringify(data)).not.toContain(email)
      expect(Object.keys(data!)).toEqual(['experience'])
      return data
    }
    expect(await shell('/', session)).toEqual({ experience: { signedIn: true, href: '/account' } })
    expect(await shell('/technology', session)).toEqual({ experience: { signedIn: true, href: '/account' } })
    expect(await shell('/account/identities?lang=da', session)).toEqual({ experience: { signedIn: true, href: '/' } })
    expect(await shell('/admin/users', session)).toEqual({ experience: { signedIn: true, href: '/' } })
    const anonymous = await auth.api.getSession({ headers: new Headers() })
    expect(await shell('/', anonymous)).toEqual({ experience: { signedIn: false, href: '/sign-in' } })
  })
  test('magic-link success and consumed-link error both retain the signed application request', async () => {
    const resume = new URL(identityPath('/auth/resume', signed, 'da'), origin).href
    const error = new URL(identityPath('/sign-in', signed, 'da'), origin).href
    expect((await request('sign-in/magic-link', { email, callbackURL: resume, errorCallbackURL: error }, '')).status).toBe(200)
    const link = mail.at(-1)!
    const verified = await request(link, undefined, '')
    expect(verified.headers.get('location')).toBe(resume)
    cookie = cookies(verified)
    const replay = await request(link, undefined, '')
    const failed = new URL(replay.headers.get('location')!)
    expect(failed.pathname).toBe('/sign-in')
    expect(failed.searchParams.has('error')).toBe(true)
    expect(await signedOAuthQuery(failed, auth)).toBe(signed)
  })
  test('password recovery keeps the signed query while adding its independent one-time token', async () => {
    const reset = new URL(identityPath('/auth/reset', signed, 'da'), origin).href
    expect((await request('request-password-reset', { email, redirectTo: reset })).status).toBe(200)
    const link = await request(mail.at(-1)!)
    const destination = new URL(link.headers.get('location')!)
    expect(destination.pathname).toBe('/auth/reset')
    expect(destination.searchParams.get('token')).toBeTruthy()
    expect(await signedOAuthQuery(destination, auth)).toBe(signed)
    const newPassword = 'Synthetic-recovered-password-2026'
    const token = destination.searchParams.get('token')
    expect((await request('reset-password', { token, newPassword })).status).toBe(200)
    expect((await request('reset-password', { token, newPassword })).status).toBe(400)
  })
  test('declining consent returns an access_denied result to the registered callback', async () => {
    const continued = await request('oauth2/continue', { postLogin: true, oauth_query: signed })
    expect(continued.status).toBe(200)
    const destination = new URL((await continued.json()).url, origin)
    expect(destination.pathname).toBe('/consent')
    const denied = await request('oauth2/consent', { accept: false, oauth_query: await signedOAuthQuery(destination, auth) })
    expect(denied.status).toBe(200)
    const result = await denied.json()
    const returned = new URL(result.url ?? result.redirect_uri)
    expect(returned.origin + returned.pathname).toBe(callback)
    expect(returned.searchParams.get('error')).toBe('access_denied')
    expect(returned.searchParams.has('code')).toBe(false)
  })
  test('an unverified user can cancel from verification and return without granting access', async () => {
    const query = new URLSearchParams({ client_id: clientId, redirect_uri: callback, response_type: 'code', scope: 'openid idun:identity',
      state: 'cancel-verification-state', nonce: randomUUID(), code_challenge_method: 'S256', code_challenge: await calculatePKCECodeChallenge(randomPKCECodeVerifier()) })
    const started = await request(`oauth2/authorize?${query}`)
    const verify = new URL(started.headers.get('location')!, origin)
    expect(verify.pathname).toBe('/verify')
    const cancelled = await request('oauth2/consent', { accept: false, oauth_query: await signedOAuthQuery(verify, auth) })
    expect(cancelled.status).toBe(200)
    const result = await cancelled.json()
    const returned = new URL(result.url ?? result.redirect_uri)
    expect(returned.origin + returned.pathname).toBe(callback)
    expect(returned.searchParams.get('error')).toBe('access_denied')
    expect(returned.searchParams.get('state')).toBe('cancel-verification-state')
    expect(returned.searchParams.has('code')).toBe(false)
  })
})
