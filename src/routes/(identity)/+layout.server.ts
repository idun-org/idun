import { config, runtime } from '#lib/server/runtime.js'
import { and, eq } from 'drizzle-orm'
import { oauthClient } from '#lib/server/db/schema.js'
import { signedOAuthQuery } from '#lib/server/oauth-query.js'
import type { LayoutServerLoad } from './$types'
export const load: LayoutServerLoad = async ({ url, cookies, request }) => {
  const requested = url.searchParams.get('lang')
  const saved = cookies.get('idun_language')
  const lang = requested === 'da' || requested === 'en' ? requested : saved === 'da' || saved === 'en' ? saved : request.headers.get('accept-language')?.startsWith('da') ? 'da' : 'en'
  if (requested === 'da' || requested === 'en') cookies.set('idun_language', requested, { path: '/', httpOnly: true, sameSite: 'lax', secure: config.origin.startsWith('https:'), maxAge: 31536000 })
  let continuationQuery = ''
  let invalidRequest = false
  let application: { name: string, host: string, requiresIdentity: boolean } | null = null
  if (runtime && url.searchParams.has('sig')) {
    try {
      continuationQuery = await signedOAuthQuery(url, runtime.auth)
      const params = new URLSearchParams(continuationQuery)
      const [client] = await runtime.db.select().from(oauthClient).where(and(eq(oauthClient.clientId, params.get('client_id') ?? ''), eq(oauthClient.disabled, false))).limit(1)
      const callback = params.get('redirect_uri') ?? ''
      if (!client || !client.redirectUris?.includes(callback)) throw new Error('Invalid application')
      application = { name: client.name ?? new URL(callback).host, host: new URL(callback).host, requiresIdentity: (params.get('scope') ?? '').split(' ').includes('idun:identity') }
    } catch { continuationQuery = ''
      invalidRequest = true }
  }
  return { lang: lang as 'da' | 'en', environment: config.environment, configured: !!runtime, mailAvailable: !!(config.smtpUrl && config.mailFrom), continuationQuery, invalidRequest, application }
}
