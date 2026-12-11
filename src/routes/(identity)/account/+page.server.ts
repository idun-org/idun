import { redirect, fail } from '@sveltejs/kit'
import { and, eq } from 'drizzle-orm'
import { runtime } from '#lib/server/runtime.js'
import { oauthClient, oauthConsent, oauthAccessToken, oauthRefreshToken } from '#lib/server/db/schema.js'
import { requireOrigin, requireSession } from '#lib/server/http.js'
import type { Actions, PageServerLoad } from './$types'
import { authorizeAdmin } from '#lib/server/admin/access.js'
export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user || !runtime) redirect(303, '/sign-in')
  const applications = await runtime.db.select({ id: oauthConsent.id, name: oauthClient.name, scopes: oauthConsent.scopes, createdAt: oauthConsent.createdAt }).from(oauthConsent)
    .innerJoin(oauthClient, eq(oauthConsent.clientId, oauthClient.clientId)).where(eq(oauthConsent.userId, locals.user.id))
  let canAdmin = false
  if (locals.session) {
    try { await authorizeAdmin(runtime.db, { userId: locals.user.id, sessionId: locals.session.id })
      canAdmin = true } catch {}
  }
  return { user: { name: locals.user.name, email: locals.user.email, emailVerified: locals.user.emailVerified }, identity: await runtime.identity.current(locals.user.id), applications, pdsAvailable: !!runtime.pds, socialAvailable: runtime.social.enabled, canAdmin }
}
export const actions: Actions = {
  disconnect: async (event) => {
    requireOrigin(event.request)
    const { user } = requireSession(event)
    if (!runtime) return fail(503, { disconnectFailed: true })
    const data = await event.request.formData()
    const id = String(data.get('id') ?? '')
    try { await runtime.db.transaction(async (tx) => {
      const [consent] = await tx.delete(oauthConsent).where(and(eq(oauthConsent.id, id), eq(oauthConsent.userId, user.id))).returning()
      if (!consent) return
      await tx.delete(oauthAccessToken).where(and(eq(oauthAccessToken.userId, user.id), eq(oauthAccessToken.clientId, consent.clientId)))
      await tx.delete(oauthRefreshToken).where(and(eq(oauthRefreshToken.userId, user.id), eq(oauthRefreshToken.clientId, consent.clientId)))
    }) } catch { return fail(503, { disconnectFailed: true }) }
    return { disconnected: true }
  }
}
