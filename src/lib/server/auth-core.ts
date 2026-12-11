import { betterAuth } from 'better-auth'
import { APIError, createAuthMiddleware, getAuthoritativeSessionFromCtx } from 'better-auth/api'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { jwt, magicLink } from 'better-auth/plugins'
import { oauthProvider } from '@better-auth/oauth-provider'
import { eq } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import * as schema from './db/schema'
import type { IdunConfig } from './config'
import { identityService } from './identity'
import { adminApiPaths, adminPlugin } from './admin/plugin'
import { authorizeAdmin } from './admin/access'
import { registrationOpen } from './admin/registration'

export function createIdunAuth(db: PostgresJsDatabase<typeof schema>, config: IdunConfig, sendMail: (email: string, url: string, kind: string) => Promise<void>, offlineAdmin = false) {
  const identity = identityService(db, config)
  return betterAuth({
    appName: 'Idun', baseURL: config.origin, basePath: '/api/auth', secret: config.secret!,
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    trustedOrigins: [config.origin],
    disabledPaths: ['/token', '/oauth2/introspect', '/oauth2/create-client', '/oauth2/update-client', '/oauth2/delete-client', '/oauth2/client/rotate-secret', ...adminApiPaths],
    hooks: { before: createAuthMiddleware(async (ctx) => {
      if (adminApiPaths.includes(ctx.path)) {
        const session = await getAuthoritativeSessionFromCtx(ctx)
        if (!session) throw new APIError('UNAUTHORIZED', { message: 'Sign in to continue' })
        try { await authorizeAdmin(db, { userId: session.user.id, sessionId: session.session.id }) }
        catch { throw new APIError('FORBIDDEN', { message: 'Administrator access is required' }) }
      }
      if (['/sign-up/email', '/sign-in/magic-link'].includes(ctx.path) && !(await registrationOpen(db))) {
        const email = typeof ctx.body?.email === 'string' ? ctx.body.email.trim().toLowerCase() : ''
        const [existing] = await db.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.email, email)).limit(1)
        if (ctx.path === '/sign-up/email') throw new APIError('FORBIDDEN', { message: 'New Idun accounts are temporarily closed. Existing accounts can still sign in.' })
        // Keep the normal acknowledgment for unknown addresses; closing signup
        // must not turn magic-link login into an email-membership oracle.
        if (!existing) return ctx.json({ status: true })
      }
      if (typeof ctx.body?.email === 'string' && ctx.body.email.toLowerCase().endsWith('@personas.invalid')) {
        throw new APIError('BAD_REQUEST', { message: 'Use your private account to manage personas' })
      }
      if (!['/oauth2/authorize', '/oauth2/token'].includes(ctx.path)) return
      const input = ctx.path === '/oauth2/authorize' ? ctx.query : ctx.body
      // These profiles need their own disclosure policy before they can be enabled.
      if (input?.resource !== undefined || input?.claims !== undefined || input?.max_age !== undefined ||
        String(input?.scope ?? '').split(' ').some((scope) => scope && !['openid', 'idun:identity'].includes(scope))) {
        throw new APIError('BAD_REQUEST', { message: 'Unsupported disclosure request' })
      }
      let clientId = input?.client_id
      const authorization = ctx.headers?.get('authorization')
      if (!clientId && authorization?.startsWith('Basic ')) {
        try { clientId = decodeURIComponent(atob(authorization.slice(6)).split(':')[0]!) } catch { return }
      }
      if (typeof clientId !== 'string') return
      const [client] = await db.select().from(schema.oauthClient).where(eq(schema.oauthClient.clientId, clientId)).limit(1)
      // Fail closed for old/operator-created clients that bypass registration defaults.
      if (client && (client.subjectType !== 'pairwise' || !client.requirePKCE || client.skipConsent || client.enableEndSession || client.backchannelLogoutUri)) {
        throw new APIError('BAD_REQUEST', { message: 'Application privacy policy is not supported' })
      }
    }) },
    advanced: { useSecureCookies: config.origin.startsWith('https:'), database: { generateId: () => crypto.randomUUID() }, defaultCookieAttributes: { httpOnly: true, sameSite: 'lax' } },
    databaseHooks: { user: { create: { before: async () => {
      // Also covers a magic link issued before registration was closed.
      if (!(await registrationOpen(db))) throw new APIError('FORBIDDEN', { message: 'New Idun accounts are temporarily closed.' })
    } } } },
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24, storeSessionInDatabase: true },
    emailAndPassword: { enabled: true, requireEmailVerification: true, minPasswordLength: 12, sendResetPassword: async ({ user, url }) => sendMail(user.email, url, 'reset') },
    emailVerification: { expiresIn: 600, sendOnSignUp: true, autoSignInAfterVerification: true, sendVerificationEmail: async ({ user, url }) => sendMail(user.email, url, 'verify') },
    account: { accountLinking: { enabled: false } },
    rateLimit: { enabled: true, storage: 'database', window: 60, max: 60, customRules: { '/sign-in/email': { window: 60, max: 8 }, '/sign-up/email': { window: 60, max: 4 }, '/sign-in/magic-link': { window: 60, max: 3 } } },
    logger: { disabled: true },
    plugins: [
      adminPlugin(),
      jwt({ disableSettingJwtHeader: true, jwt: { issuer: config.origin }, jwks: { keyPairConfig: { alg: 'ES256' }, rotationInterval: 60 * 60 * 24 * 30, gracePeriod: 60 * 60 * 24 * 30 } }),
      magicLink({ expiresIn: 600, storeToken: 'hashed', sendMagicLink: async ({ email, url }) => sendMail(email, url, 'sign-in') }),
      oauthProvider({
        loginPage: '/sign-in', consentPage: '/consent',
        allowInsecureRedirectUri: (url) => config.environment === 'test' && ['localhost', '127.0.0.1'].includes(url.hostname),
        scopes: ['openid', 'idun:identity'], requireOpenId: true,
        grantTypes: ['authorization_code'], pairwiseSecret: config.pairwiseSecret!,
        omitAuthTime: true,
        clientPrivileges: ({ action }) => offlineAdmin || action === 'read',
        allowDynamicClientRegistration: false, allowUnauthenticatedClientRegistration: false,
        accessTokenExpiresIn: 300, idTokenExpiresIn: 300, codeExpiresIn: 600,
        postLogin: {
          page: '/verify', consentReferenceId: () => undefined,
          shouldRedirect: async ({ user, scopes }) => scopes.includes('idun:identity') && !(await identity.currentForPrincipal(user.id))
        },
        customIdTokenClaims: async ({ user, scopes, metadata }) => {
          if (scopes.some((scope) => !['openid', 'idun:identity'].includes(scope))) throw new APIError('BAD_REQUEST', { message: 'Unsupported disclosure request' })
          return identity.claims(user.id, scopes, metadata?.idunIdentityAllowed === true)
        },
        customUserInfoClaims: async ({ user, scopes, jwt: token, requestedClaims }) => {
          // Fail closed on outstanding grants from the earlier profile/email POC.
          if (scopes.some((scope) => !['openid', 'idun:identity'].includes(scope)) || requestedClaims.length) throw new APIError('UNAUTHORIZED', { message: 'Please authorise the application again' })
          const clientId = token.azp ?? token.client_id
          if (typeof clientId !== 'string') throw new APIError('UNAUTHORIZED', { message: 'Unsupported application' })
          const [client] = await db.select().from(schema.oauthClient).where(eq(schema.oauthClient.clientId, clientId)).limit(1)
          if (!client || client.subjectType !== 'pairwise') throw new APIError('UNAUTHORIZED', { message: 'Unsupported application' })
          return identity.claims(user.id, scopes, (client.metadata as { idunIdentityAllowed?: boolean } | null)?.idunIdentityAllowed === true)
        },
        advertisedMetadata: { subject_types_supported: ['pairwise'], claims_parameter_supported: false,
          claims_supported: ['sub', 'iss', 'aud', 'exp', 'iat', 'scope', 'azp', 'nonce', 'acr', 'at_hash', 'identity_verified', 'identity_provider', 'identity_environment'] }
      })
    ]
  })
}
export type IdunAuth = ReturnType<typeof createIdunAuth>
