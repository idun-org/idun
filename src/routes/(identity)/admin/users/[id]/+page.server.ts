import { error, fail } from '@sveltejs/kit'
import { AdminError } from '#lib/server/admin/access.js'
import { adminForm, requireAdmin } from '#lib/server/admin/http.js'
import type { Actions, PageServerLoad } from './$types'
export const load: PageServerLoad = async event => {
  const { admin, actor } = await requireAdmin(event)
  try { return await admin.detail(actor, event.params.id) }
  catch (issue) { if (issue instanceof AdminError && issue.code === 'invalid') error(404, 'Account not found')
    throw issue }
}
export const actions: Actions = {
  default: async event => {
    const { admin, actor } = await requireAdmin(event)
    const form = await adminForm(event)
    const action = form.get('operation')
    if (!['suspend', 'resume', 'revoke-all', 'revoke-session'].includes(action ?? '') || form.get('confirm') !== 'yes') return fail(400, { failed: true, confirmationRequired: true })
    try {
      await admin.change(actor, event.request.headers, event.params.id, action as 'suspend' | 'resume' | 'revoke-all' | 'revoke-session', form.get('sessionId') ?? '')
      return { changed: action }
    } catch (issue) {
      return fail(issue instanceof AdminError && issue.code === 'protected' ? 409 : 503, { failed: true, confirmationRequired: false })
    }
  }
}
