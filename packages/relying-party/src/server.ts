import { createHash, randomBytes, randomUUID } from 'node:crypto'
import postgres from 'postgres'
import * as oidc from 'openid-client'

type Environment = Record<string, string | undefined>
export function readRelyingPartyConfig(env: Environment, application: 'indlaeg' | 'vionio' | 'example') {
  const enabled = env.IDUN_RP_ENABLED === 'true'
  if (!enabled) return null
  if (env.IDUN_RP_ENVIRONMENT !== 'test') throw new Error('Idun POC client is restricted to test deployments')
  const origin = new URL(env.IDUN_RP_ORIGIN!)
  const issuer = new URL(env.IDUN_RP_ISSUER!)
  for (const url of [origin, issuer]) {
    if (url.origin !== url.href.replace(/\/$/, '') || url.username || url.password || (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname))) throw new Error('Invalid Idun RP origin')
  }
  if (!env.IDUN_RP_DATABASE_URL || !env.IDUN_RP_CLIENT_ID || !env.IDUN_RP_CLIENT_SECRET) throw new Error('Incomplete Idun RP configuration')
  return { application, origin: origin.origin, issuer: issuer.origin, clientId: env.IDUN_RP_CLIENT_ID, clientSecret: env.IDUN_RP_CLIENT_SECRET, databaseUrl: env.IDUN_RP_DATABASE_URL, requireIdentity: env.IDUN_RP_REQUIRE_IDENTITY === 'true' }
}
export type RelyingPartyConfig = NonNullable<ReturnType<typeof readRelyingPartyConfig>>
export interface CookieJar {
  get(name: string): string | undefined
  set(name: string, value: string, options: { path: string, httpOnly: boolean, secure: boolean, sameSite: 'lax', maxAge: number }): void
  delete(name: string, options: { path: string }): void
}
const hash = (value: string) => createHash('sha256').update(value).digest('hex')
const token = () => randomBytes(32).toString('base64url')

export function createRelyingParty(config: RelyingPartyConfig) {
  const db = postgres(config.databaseUrl, { max: 3, connect_timeout: 5, idle_timeout: 20, onnotice: () => {} })
  const callback = `${config.origin}/idun-test/callback`
  const cookieOptions = { path: '/idun-test', httpOnly: true, secure: config.origin.startsWith('https:'), sameSite: 'lax' as const, maxAge: 600 }
  let discovery: Promise<oidc.Configuration> | undefined
  const provider = () => discovery ??= oidc.discovery(new URL(config.issuer), config.clientId, { token_endpoint_auth_method: 'client_secret_basic' }, oidc.ClientSecretBasic(config.clientSecret), {
    execute: config.issuer.startsWith('http://') ? [oidc.allowInsecureRequests, oidc.enableNonRepudiationChecks] : [oidc.enableNonRepudiationChecks]
  }).catch((issue) => { discovery = undefined
 throw issue })
  function sameOrigin(request: Request) {
    if (request.headers.get('origin') !== config.origin) throw new Error('Invalid request origin')
  }
  return {
    async start(request: Request, cookies: CookieJar) {
      sameOrigin(request)
      const client = await provider()
      const id = token()
      const binding = token()
      const state = oidc.randomState()
      const nonce = oidc.randomNonce()
      const verifier = oidc.randomPKCECodeVerifier()
      await db`DELETE FROM idun_rp_flow WHERE expires_at < now()`
      await db`INSERT INTO idun_rp_flow (id, application, binding_hash, state, nonce, verifier, expires_at) VALUES (${id}, ${config.application}, ${hash(binding)}, ${state}, ${nonce}, ${verifier}, ${new Date(Date.now() + 600000)})`
      cookies.set('idun_rp_flow', `${id}.${binding}`, cookieOptions)
      return oidc.buildAuthorizationUrl(client, { redirect_uri: callback, response_type: 'code', scope: config.requireIdentity ? 'openid idun:identity' : 'openid', state, nonce, code_challenge_method: 'S256', code_challenge: await oidc.calculatePKCECodeChallenge(verifier) }).href
    },
    async complete(url: URL, cookies: CookieJar) {
      const binding = cookies.get('idun_rp_flow') ?? ''
      cookies.delete('idun_rp_flow', { path: '/idun-test' })
      const [id, secret] = binding.split('.')
      if (!id || !secret || url.origin + url.pathname !== callback) throw new Error('Missing browser binding')
      // Atomic take before any network calls. Replayed callbacks cannot create another session.
      const [flow] = await db`DELETE FROM idun_rp_flow WHERE id = ${id} AND application = ${config.application} RETURNING *`
      if (!flow || flow.binding_hash !== hash(secret) || new Date(flow.expires_at) <= new Date()) throw new Error('Expired or invalid browser binding')
      const client = await provider()
      const tokens = await oidc.authorizationCodeGrant(client, url, { pkceCodeVerifier: flow.verifier, expectedState: flow.state, expectedNonce: flow.nonce, idTokenExpected: true })
      const claims = tokens.claims()
      if (!claims || claims.iss !== config.issuer || typeof claims.sub !== 'string') throw new Error('Invalid Idun identity')
      // Status is an observation at issuance. Recheck after the ID token expires.
      const expiresAt = new Date(Number(claims.exp) * 1000)
      if (config.requireIdentity && (claims.identity_verified !== true || claims.identity_environment !== 'test' || claims.identity_provider !== 'altid' || !(expiresAt.getTime() > Date.now()))) throw new Error('A current test identity verification is required')
      const profile = await oidc.fetchUserInfo(client, tokens.access_token, claims.sub)
      const name = typeof profile.name === 'string' ? profile.name.slice(0, 100) : 'Idun user'
      const sessionToken = token()
      await db.begin(async (tx) => {
        const [local] = await tx`INSERT INTO idun_rp_profile (id, application, issuer, subject, name) VALUES (${randomUUID()}, ${config.application}, ${claims.iss}, ${claims.sub}, ${name}) ON CONFLICT (application, issuer, subject) DO UPDATE SET name = EXCLUDED.name RETURNING id`
        await tx`INSERT INTO idun_rp_session (token_hash, application, profile_id, expires_at, identity_environment, identity_verified_at) VALUES (${hash(sessionToken)}, ${config.application}, ${local!.id}, ${new Date(Math.min(Date.now() + 86400000, config.requireIdentity ? expiresAt.getTime() : Infinity))}, ${config.requireIdentity ? 'test' : null}, ${config.requireIdentity ? new Date() : null})`
      })
      // Tokens are never sent to the browser or persisted in the RP database.
      cookies.set('idun_rp_session', sessionToken, { ...cookieOptions, maxAge: 86400 })
    },
    async profile(cookies: CookieJar) {
      const sessionToken = cookies.get('idun_rp_session')
      if (!sessionToken || sessionToken.length > 200) return null
      const [row] = await db`SELECT p.id, p.name, s.identity_environment, s.identity_verified_at, s.expires_at FROM idun_rp_session s JOIN idun_rp_profile p ON p.id = s.profile_id WHERE s.token_hash = ${hash(sessionToken)} AND s.application = ${config.application} AND s.expires_at > now()`
      return row ? { id: String(row.id), name: String(row.name), verified: row.identity_environment === 'test', environment: 'test', expiresAt: new Date(row.expires_at).toISOString() } : null
    },
    async signOut(request: Request, cookies: CookieJar) {
      sameOrigin(request)
      const sessionToken = cookies.get('idun_rp_session')
      if (sessionToken) await db`DELETE FROM idun_rp_session WHERE token_hash = ${hash(sessionToken)} AND application = ${config.application}`
      cookies.delete('idun_rp_session', { path: '/idun-test' })
    },
    close: () => db.end()
  }
}
