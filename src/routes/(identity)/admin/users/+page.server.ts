import { requireAdmin } from '#lib/server/admin/http.js'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = async event => {
  const { admin, actor } = await requireAdmin(event)
  return admin.users(actor, event.url.searchParams.get('q') ?? '', Number(event.url.searchParams.get('offset') ?? 0))
}
