import { error, json } from '@sveltejs/kit'
import { runtime } from '#lib/server/runtime.js'
export async function GET() {
  if (!runtime?.social.enabled) error(404)
  return json((await runtime.social.metadata()).metadata, { headers: { 'cache-control': 'public, max-age=300' } })
}
