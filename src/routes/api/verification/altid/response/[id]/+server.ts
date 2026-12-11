import { json } from '@sveltejs/kit'
import { boundedText } from '#lib/server/http.js'
import { receivePresentation } from '#lib/server/verification/service.js'
import type { RequestHandler } from './$types'
export const POST: RequestHandler = async ({ request, params }) => {
  try {
    if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) return json({ error: 'invalid_request' }, { status: 400 })
    const body = new URLSearchParams(await boundedText(request, 1_100_000))
    const response = body.getAll('response')
    if (response.length !== 1 || !response[0]) return json({ error: 'invalid_request' }, { status: 400 })
    return json(await receivePresentation(params.id, response[0]))
  } catch (issue) {
    console.info(JSON.stringify({ event: 'verification_rejected', provider: 'altid' }))
    return json({ error: 'invalid_request' }, { status: issue instanceof Error && 'code' in issue && issue.code === 'claims_not_satisfied' ? 200 : 400 })
  }
}
