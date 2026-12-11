import { error, redirect } from '@sveltejs/kit'
import { idunRp } from '#lib/server/idun-rp.js'
import type { RequestHandler } from './$types'
export const POST: RequestHandler = async ({ request, cookies, url, setHeaders }) => {
  setHeaders({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' })
  if (!idunRp) error(404, 'Not found')
  let target: string
  try { target = await idunRp.start(request, cookies) } catch { redirect(303, '/idun-test?error=1') }
  redirect(303, target)
}
