import { error, fail, redirect } from '@sveltejs/kit'
import { runtime } from '#lib/server/runtime.js'
import { boundedText, requireOrigin, requireSession } from '#lib/server/http.js'
import { PdsError } from '#lib/server/pds/client.js'
import type { Actions, PageServerLoad, RequestEvent } from './$types'

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user || !locals.session) redirect(303, '/sign-in')
  if (!runtime?.pds) error(404, 'Hosted identity management is not enabled')
  if (!locals.user.emailVerified) error(403, 'Confirm your account email first')
  const actor = { ownerId: locals.user.id, sessionId: locals.session.id }
  try {
    const inventory = await runtime.pds.list(actor)
    const createIntent = runtime.pds.config ? await runtime.pds.intent(actor, 'create') : ''
    return { ...inventory, createIntent, pdsOrigin: runtime.pds.config?.origin ?? null, domains: runtime.pds.config?.domains ?? [], oauthEnabled: runtime.social.enabled }
  } catch { error(403, 'Use your private Idun account to manage hosted identities') }
}

async function action(event: RequestEvent, operation: 'persona' | 'create' | 'move' | 'detach') {
  requireOrigin(event.request)
  const { user, session } = requireSession(event)
  if (!runtime?.pds) error(404, 'Hosted identity management is not enabled')
  if (!event.request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) error(415, 'Unsupported form encoding')
  const data = new URLSearchParams(await boundedText(event.request, 16384))
  const get = (key: string) => data.get(key) ?? ''
  const fields = { label: get('label').slice(0, 100), identifier: get('identifier').slice(0, 253), personaId: get('personaId').slice(0, 64), identityId: get('identityId').slice(0, 64) }
  const failure = (issue: string, status = 400) => fail(status, { issue, operation, fields })
  if (get('consent') !== 'yes') return failure('consent')
  if (operation === 'create' && get('password') !== get('passwordAgain')) return failure('passwords')
  const actor = { ownerId: user.id, sessionId: session.id }
  try {
    if (operation === 'persona') await runtime.pds.createPersona(actor, get('label'))
    else if (operation === 'move') await runtime.pds.move(actor, get('identityId'), get('personaId'))
    else if (operation === 'detach') await runtime.pds.detach(actor, get('identityId'))
    else await runtime.pds.submit(actor, operation, { operationId: get('operationId'), personaId: get('personaId'), identifier: get('identifier'),
      password: get('password'), email: get('email').trim(), inviteCode: get('inviteCode').trim(), authFactorToken: get('authFactorToken').trim() })
  } catch (issue) {
    // Never echo credentials, raw upstream errors, or their response objects.
    return failure(issue instanceof PdsError ? issue.code : 'unavailable', issue instanceof PdsError && issue.code === 'limited' ? 429 : 400)
  }
  const lang = event.url.searchParams.get('lang') === 'da' ? 'da' : 'en'
  redirect(303, `/account/identities?lang=${lang}&done=${operation}`)
}
export const actions: Actions = {
  persona: event => action(event, 'persona'),
  create: event => action(event, 'create'),
  move: event => action(event, 'move'),
  detach: event => action(event, 'detach')
}
