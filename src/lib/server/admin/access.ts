import { and, eq, gt, notExists } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import * as schema from '../db/schema'

export type AdminActor = { userId: string, sessionId: string }
export class AdminError extends Error {
  constructor(public code: 'forbidden' | 'invalid' | 'protected' | 'unavailable') { super(code) }
}
export const adminRole = (role: string | null | undefined) => role?.split(',').includes('admin') === true
export const ownerAccount = (db: PostgresJsDatabase<typeof schema>) => notExists(db.select({ id: schema.persona.id }).from(schema.persona).where(eq(schema.persona.principalId, schema.user.id)))

export async function authorizeAdmin(db: PostgresJsDatabase<typeof schema>, actor: AdminActor) {
  const [record] = await db.select({ role: schema.user.role, verified: schema.user.emailVerified, banned: schema.user.banned, impersonatedBy: schema.session.impersonatedBy })
    .from(schema.session).innerJoin(schema.user, eq(schema.session.userId, schema.user.id))
    .where(and(eq(schema.session.id, actor.sessionId), eq(schema.user.id, actor.userId), gt(schema.session.expiresAt, new Date()), ownerAccount(db))).limit(1)
  if (!record || !record.verified || record.banned || record.impersonatedBy || !adminRole(record.role)) throw new AdminError('forbidden')
}
