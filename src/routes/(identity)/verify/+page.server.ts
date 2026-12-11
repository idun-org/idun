import { redirect } from '@sveltejs/kit'
import { runtime } from '#lib/server/runtime.js'
import { signedOAuthQuery } from '#lib/server/oauth-query.js'
import { getTransaction, recipientName, verificationAvailable } from '#lib/server/verification/service.js'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = async ({ url, locals }) => {
  if (!locals.user || !locals.session) redirect(303, `/sign-in${url.search}`)
  let query = ''
  let invalidQuery = false
  try { if (runtime) query = await signedOAuthQuery(url, runtime.auth) } catch { invalidQuery = true }
  const transaction = url.searchParams.get('transaction')
  const row = transaction ? await getTransaction(transaction, locals.session.id) : null
  return { query, invalidQuery, accountEmail: locals.user.email, recipientName, available: verificationAvailable,
    identity: await runtime?.identity.current(locals.user.id) ?? null,
    transaction: row ? { id: row.id, status: row.status, expiresAt: row.expiresAt.toISOString() } : null }
}
