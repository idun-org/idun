import { randomUUID } from 'node:crypto'
import { eq, sql } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import * as schema from './db/schema'

// Used by private management. This is not an OIDC account-switching API: its
// future broker must bind a selection to each authorization flow separately.
export function personaService(db: PostgresJsDatabase<typeof schema>) {
  return {
    async create(ownerId: string, label: string) {
      const trimmed = label.trim()
      if (!trimmed || trimmed.length > 100) throw new Error('Invalid private persona label')
      return db.transaction(async (tx) => {
        await tx.execute(sql`SELECT id FROM "user" WHERE id = ${ownerId} FOR UPDATE`)
        const [owner] = await tx.select().from(schema.user).where(eq(schema.user.id, ownerId)).limit(1)
        const [nested] = await tx.select().from(schema.persona).where(eq(schema.persona.principalId, ownerId)).limit(1)
        if (!owner || nested) throw new Error('A private account must own the persona')
        const owned = await tx.select({ id: schema.persona.id }).from(schema.persona).where(eq(schema.persona.ownerId, ownerId))
        if (owned.length >= 20) throw new Error('Persona limit reached')
        const principalId = randomUUID()
        const createdAt = new Date()
        // No password, recovery address, legal name or external account is copied.
        await tx.insert(schema.user).values({ id: principalId, name: 'Idun persona', email: `${randomUUID()}@personas.invalid`, emailVerified: false, createdAt, updatedAt: createdAt })
        const [persona] = await tx.insert(schema.persona).values({ id: randomUUID(), ownerId, principalId, label: trimmed, createdAt }).returning()
        return persona!
      })
    }
  }
}
