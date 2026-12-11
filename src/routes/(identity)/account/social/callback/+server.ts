import { redirect } from '@sveltejs/kit'
import { runtime } from '#lib/server/runtime.js'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = async ({ locals, url }) => {
  let success = false
  if (runtime?.social.enabled && locals.user && locals.session) {
    try {
      await runtime.social.complete({ ownerId: locals.user.id, sessionId: locals.session.id }, url.searchParams.toString())
      success = true
    } catch { /* No upstream error, code, token or account details enter logs. */ }
  }
  redirect(303, success ? '/account/social?done=connected' : '/account/social?error=connection')
}
