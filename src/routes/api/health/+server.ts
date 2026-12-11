import { json } from '@sveltejs/kit'
import { sql } from 'drizzle-orm'
import { config, runtime } from '#lib/server/runtime.js'
export async function GET() {
  try {
    if (!runtime) return json({ status: 'unconfigured', environment: config.environment }, { status: 503 })
    await runtime.db.execute(sql`select 1`)
    return json({ status: 'ok', environment: config.environment })
  } catch { return json({ status: 'unavailable', environment: config.environment }, { status: 503 }) }
}
