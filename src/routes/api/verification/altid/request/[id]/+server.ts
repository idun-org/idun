import { requestObject } from '#lib/server/verification/service.js'
import type { RequestHandler } from './$types'
export const GET: RequestHandler = async ({ params }) => {
  const jwt = await requestObject(params.id)
  return jwt ? new Response(jwt, { headers: { 'Content-Type': 'application/oauth-authz-req+jwt', 'Cache-Control': 'no-store' } }) : new Response('Request expired', { status: 410 })
}
