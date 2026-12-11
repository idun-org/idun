import { error, redirect, type RequestEvent } from '@sveltejs/kit'
import { runtime } from '../runtime'
import { boundedText, requireOrigin } from '../http'
import { AdminError } from './access'

export async function requireAdmin(event: RequestEvent) {
  if (!event.locals.user || !event.locals.session) redirect(303, '/sign-in')
  if (!runtime) error(503, 'Idun is not configured')
  const actor = { userId: event.locals.user.id, sessionId: event.locals.session.id }
  try { await runtime.admin.authorize(actor) }
  catch (issue) { if (issue instanceof AdminError) error(403, 'Administrator access is required')
    error(503, 'Administration is temporarily unavailable') }
  return { admin: runtime.admin, actor }
}
export async function adminForm(event: RequestEvent) {
  requireOrigin(event.request)
  if (!event.request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) error(415, 'Use the administration form')
  return new URLSearchParams(await boundedText(event.request, 4096))
}
