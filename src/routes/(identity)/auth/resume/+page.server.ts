import { redirect } from '@sveltejs/kit'
import { runtime } from '#lib/server/runtime.js'
import { signedOAuthQuery } from '#lib/server/oauth-query.js'
import type { PageServerLoad } from './$types'
export const load: PageServerLoad = async ({ url, locals }) => {
  if (!locals.user) redirect(303, `/sign-in${url.search}`)
  if (!runtime) return { invalid: true }
  try {
    const query = await signedOAuthQuery(url, runtime.auth)
    if (!query) redirect(303, '/account')
    return { query }
  } catch (issue) {
    if (issue && typeof issue === 'object' && 'status' in issue) throw issue
    return { invalid: true }
  }
}
