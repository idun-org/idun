import { error, redirect } from '@sveltejs/kit'
import { and, eq } from 'drizzle-orm'
import { runtime } from '#lib/server/runtime.js'
import { oauthClient } from '#lib/server/db/schema.js'
import { signedOAuthQuery } from '#lib/server/oauth-query.js'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = async ({ url, locals }) => {
  if (!runtime) error(503, 'Authentication not configured')
  if (!locals.user) redirect(303, `/sign-in${url.search}`)
  let query: string
  try { query = await signedOAuthQuery(url, runtime.auth) } catch { error(400, 'Application request expired or changed. Start again from the application.') }
  if (!query) error(400, 'Start sign-in from the application')
  const params = new URLSearchParams(query)
  const [client] = await runtime.db.select().from(oauthClient).where(and(eq(oauthClient.clientId, params.get('client_id') ?? ''), eq(oauthClient.disabled, false))).limit(1)
  if (!client) error(400, 'Unknown application')
  if (!client.redirectUris?.includes(params.get('redirect_uri') ?? '')) error(400, 'Invalid application callback')
  const scopes = (params.get('scope') ?? '').split(' ').filter(Boolean)
  if (!scopes.every((scope) => client.scopes?.includes(scope))) error(400, 'Invalid application permissions')
  const host = new URL(params.get('redirect_uri')!).host
  return { query, accountEmail: locals.user.email, applicationName: client.name ?? host, host, scopes }
}
