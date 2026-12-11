import { json, error } from '@sveltejs/kit'
import { runtime } from '#lib/server/runtime.js'
import { requireSession, requireOrigin, boundedText } from '#lib/server/http.js'
import { signedOAuthQuery } from '#lib/server/oauth-query.js'
import { startVerification } from '#lib/server/verification/service.js'
import type { RequestHandler } from './$types'
export const POST: RequestHandler = async (event) => {
  const { user, session } = requireSession(event)
  requireOrigin(event.request)
  if (!user.emailVerified || !runtime) error(403, 'Verify your email first')
  try {
    const body = JSON.parse(await boundedText(event.request, 16000))
    const query = await signedOAuthQuery(new URL(`/verify?${typeof body.oauthQuery === 'string' ? body.oauthQuery : ''}`, event.url.origin), runtime.auth)
    return json(await startVerification(user.id, session.id, event.request.headers.get('user-agent') ?? '', query))
  } catch { return json({ error: 'Verification could not start. Check configuration or try again in a minute.' }, { status: 400 }) }
}
