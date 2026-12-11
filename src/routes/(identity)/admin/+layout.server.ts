import { requireAdmin } from '#lib/server/admin/http.js'
import type { LayoutServerLoad } from './$types'
export const load: LayoutServerLoad = async event => {
  await requireAdmin(event)
  return {}
}
