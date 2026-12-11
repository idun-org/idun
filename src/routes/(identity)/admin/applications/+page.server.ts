import { requireAdmin } from '#lib/server/admin/http.js'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = async event => {
  const { admin, actor } = await requireAdmin(event)
  return { applications: await admin.applications(actor) }
}
