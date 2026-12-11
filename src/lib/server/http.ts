import { error } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { config } from './runtime'

export function requireSession(event: RequestEvent) {
  if (!event.locals.user || !event.locals.session) error(401, 'Sign in to continue')
  return { user: event.locals.user, session: event.locals.session }
}
export function requireOrigin(request: Request) {
  if (request.headers.get('origin') !== config.origin) error(403, 'Invalid request origin')
}
export async function boundedText(request: Request, limit: number) {
  const reader = request.body?.getReader()
  if (!reader) error(400, 'Missing response')
  let length = 0
  const chunks: Uint8Array[] = []
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    length += value.length
    if (length > limit) { await reader.cancel()
 error(413, 'Response too large') }
    chunks.push(value)
  }
  const bytes = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) { bytes.set(chunk, offset)
 offset += chunk.length }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}
