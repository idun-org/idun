import { and, eq } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import * as schema from '../db/schema'
import { adminRole, ownerAccount } from './access'

export async function grantAdministrator(db: PostgresJsDatabase<typeof schema>, email: string) {
  email = email.trim().toLowerCase()
  await db.transaction(async tx => {
    const [user] = await tx.select().from(schema.user).where(and(eq(schema.user.email, email), ownerAccount(db))).for('update').limit(1)
    if (!user?.emailVerified || user.banned) throw new Error('A verified, active private owner account is required. Create and verify it before granting access.')
    if (adminRole(user.role)) return
    await tx.update(schema.user).set({ role: 'admin', updatedAt: new Date() }).where(eq(schema.user.id, user.id))
    await tx.insert(schema.adminAudit).values({ id: crypto.randomUUID(), actorId: null, targetId: user.id, action: 'admin.granted', status: 'applied', source: 'operator-cli', createdAt: new Date(), completedAt: new Date() })
  })
}
