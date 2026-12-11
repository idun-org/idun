import { json, error } from '@sveltejs/kit'
import { requireSession, requireOrigin } from '#lib/server/http.js'
import { verificationStatus, cancelVerification } from '#lib/server/verification/service.js'
import type { RequestHandler } from './$types'
export const GET: RequestHandler = async (event) => {
  const { session } = requireSession(event)
  const row = await verificationStatus(event.params.id, session.id)
  if (!row) error(404, 'Verification not found')
  return json({ status: row.status, expiresAt: row.expiresAt })
}
export const DELETE: RequestHandler = async (event) => {
  const { session } = requireSession(event)
  requireOrigin(event.request)
  await cancelVerification(event.params.id, session.id)
  return json({ status: 'cancelled' })
}
