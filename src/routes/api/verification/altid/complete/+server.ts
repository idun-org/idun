import { redirect } from '@sveltejs/kit'
import { completeVerification } from '#lib/server/verification/service.js'
import type { RequestHandler } from './$types'
export const GET: RequestHandler = async ({ url, locals }) => {
  let query: string
  try {
    const code = url.searchParams.get('response_code')
    if (!code || code.length > 200) throw new Error('Invalid response code')
    query = await completeVerification(code, locals.user?.id, locals.session?.id)
  } catch { redirect(303, '/verify?result=failed') }
  redirect(303, `/verify?result=success${query ? `&${query}` : ''}`)
}
