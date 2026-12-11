import { fail } from '@sveltejs/kit'
import { adminForm, requireAdmin } from '#lib/server/admin/http.js'
import type { Actions, PageServerLoad } from './$types'
export const load: PageServerLoad = async event => {
  const { admin, actor } = await requireAdmin(event)
  return admin.settings(actor)
}
export const actions: Actions = {
  default: async event => {
    const { admin, actor } = await requireAdmin(event)
    const form = await adminForm(event)
    if (form.get('confirm') !== 'yes' || !['yes', null].includes(form.get('enabled'))) return fail(400, { failed: true })
    try { await admin.setRegistration(actor, form.get('enabled') === 'yes')
      return { saved: true } }
    catch { return fail(503, { failed: true }) }
  }
}
