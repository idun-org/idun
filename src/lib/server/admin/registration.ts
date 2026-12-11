import { eq } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import * as schema from '../db/schema'

export async function registrationOpen(db: PostgresJsDatabase<typeof schema>) {
  const [setting] = await db.select({ enabled: schema.adminSetting.enabled }).from(schema.adminSetting).where(eq(schema.adminSetting.key, 'registration')).limit(1)
  return setting?.enabled ?? true
}
