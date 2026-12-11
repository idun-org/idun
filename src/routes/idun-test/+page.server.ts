import { error } from '@sveltejs/kit'
import { idunRp } from '#lib/server/idun-rp.js'
import type { PageServerLoad } from './$types'
export const prerender = false
export const load: PageServerLoad = async ({ cookies, url }) => {
  if (!idunRp) error(404, 'Not found')
  return { profile: await idunRp.profile(cookies), failed: url.searchParams.has('error') }
}
