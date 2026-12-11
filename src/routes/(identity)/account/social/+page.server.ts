import { error, fail, redirect } from '@sveltejs/kit'
import { runtime } from '#lib/server/runtime.js'
import { boundedText, requireOrigin, requireSession } from '#lib/server/http.js'
import type { Actions, PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ locals, url }) => {
  if (!locals.user || !locals.session) redirect(303, '/sign-in')
  if (!runtime?.social.enabled) error(404, 'Social account connections are not enabled')
  if (!locals.user.emailVerified) error(403, 'Confirm your account email first')
  const context = { ownerId: locals.user.id, sessionId: locals.session.id }
  const [personas, identities] = await Promise.all([runtime.social.personas(context), runtime.social.list(context)])
  return { personas, identities, connected: url.searchParams.get('done') === 'connected', connectionFailed: url.searchParams.get('error') === 'connection' }
}

export const actions: Actions = {
  default: async event => {
    requireOrigin(event.request)
    const { user, session } = requireSession(event)
    if (!runtime?.social.enabled) error(404, 'Social account connections are not enabled')
    if (!event.request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) error(415, 'Unsupported form encoding')
    const data = new URLSearchParams(await boundedText(event.request, 4096))
    const context = { ownerId: user.id, sessionId: session.id }
    let destination = '/account/social'
    try {
      if (data.get('operation') === 'persona') await runtime.social.createPersona(context, data.get('label') || '')
      else if (data.get('operation') === 'disconnect') {
        if (data.get('consent') !== 'yes') return fail(400, { issue: 'consent' })
        await runtime.social.disconnect(context, data.get('id') || '')
      } else {
        if (data.get('consent') !== 'yes') return fail(400, { issue: 'consent' })
        destination = await runtime.social.begin(context, data.get('identifier') || '', data.get('personaId') || '')
      }
    } catch { return fail(400, { issue: 'connection' }) }
    redirect(303, destination)
  }
}
