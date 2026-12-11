import { randomUUID } from 'node:crypto'
import { and, eq, gt, lt, ne, sql } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import * as schema from '../db/schema'
import { personaService } from '../personas'
import { creationHandle, PdsError, validDid, validHandle, type PdsConfig, type pdsClient } from './client'

type Database = PostgresJsDatabase<typeof schema>
type Store = Pick<Database, 'select' | 'execute'>
export type PrivateActor = { ownerId: string, sessionId: string }
type Input = { operationId: string, personaId: string, identifier: string, password: string, email?: string, inviteCode?: string, authFactorToken?: string }

async function authorize(store: Store, actor: PrivateActor) {
  const [account] = await store.select({ id: schema.user.id, verified: schema.user.emailVerified }).from(schema.user)
    .innerJoin(schema.session, eq(schema.session.userId, schema.user.id))
    .where(and(eq(schema.user.id, actor.ownerId), eq(schema.session.id, actor.sessionId), gt(schema.session.expiresAt, new Date()))).limit(1)
  const [principal] = await store.select({ id: schema.persona.id }).from(schema.persona).where(eq(schema.persona.principalId, actor.ownerId)).limit(1)
  if (!account?.verified || principal) throw new PdsError('credentials')
}

export function pdsService(db: Database, config: PdsConfig | null, client: ReturnType<typeof pdsClient> | null) {
  async function lock(store: Store, actor: PrivateActor) {
    await store.execute(sql`SELECT id FROM "user" WHERE id = ${actor.ownerId} FOR UPDATE`)
    await authorize(store, actor)
  }
  async function ownedPersona(store: Store, actor: PrivateActor, id: string) {
    const [persona] = await store.select().from(schema.persona).where(and(eq(schema.persona.id, id), eq(schema.persona.ownerId, actor.ownerId))).limit(1)
    if (!persona) throw new PdsError('invalid')
    return persona
  }
  return {
    config,
    async list(actor: PrivateActor) {
      await authorize(db, actor)
      const personas = await db.select({ id: schema.persona.id, label: schema.persona.label }).from(schema.persona).where(eq(schema.persona.ownerId, actor.ownerId))
      const identities = await db.select({ id: schema.hostedIdentity.id, personaId: schema.hostedIdentity.personaId, did: schema.hostedIdentity.did,
        handle: schema.hostedIdentity.handle, pds: schema.hostedIdentity.pds, controlVerifiedAt: schema.hostedIdentity.controlVerifiedAt }).from(schema.hostedIdentity)
        .innerJoin(schema.persona, eq(schema.hostedIdentity.personaId, schema.persona.id)).where(eq(schema.persona.ownerId, actor.ownerId))
      // A crashed process must never silently retry a possibly successful create.
      await db.update(schema.pdsOperation).set({ status: 'uncertain' }).where(and(eq(schema.pdsOperation.ownerId, actor.ownerId), eq(schema.pdsOperation.status, 'pending'), lt(schema.pdsOperation.startedAt, new Date(Date.now() - 120000))))
      // Fresh browser OAuth proof can recover a creation whose reply was lost.
      for (const identity of identities) if (identity.pds === config?.origin) {
        await db.update(schema.pdsOperation).set({ status: 'complete' }).where(and(eq(schema.pdsOperation.ownerId, actor.ownerId), eq(schema.pdsOperation.status, 'uncertain'),
          eq(schema.pdsOperation.handle, identity.handle), lt(schema.pdsOperation.startedAt, identity.controlVerifiedAt)))
      }
      const unresolved = await db.select({ handle: schema.pdsOperation.handle, kind: schema.pdsOperation.kind }).from(schema.pdsOperation)
        .where(and(eq(schema.pdsOperation.ownerId, actor.ownerId), eq(schema.pdsOperation.status, 'uncertain')))
      return { personas, identities, unresolved }
    },
    async createPersona(actor: PrivateActor, label: string) {
      await authorize(db, actor)
      try { await personaService(db).create(actor.ownerId, label) } catch { throw new PdsError('invalid') }
    },
    async intent(actor: PrivateActor, kind: 'create' | 'connect') {
      return db.transaction(async tx => {
        await lock(tx, actor)
        const [existing] = await tx.select().from(schema.pdsOperation).where(and(eq(schema.pdsOperation.ownerId, actor.ownerId), eq(schema.pdsOperation.sessionId, actor.sessionId),
          eq(schema.pdsOperation.kind, kind), eq(schema.pdsOperation.status, 'draft'), gt(schema.pdsOperation.expiresAt, new Date()))).limit(1)
        if (existing) return existing.id
        const id = randomUUID()
        await tx.insert(schema.pdsOperation).values({ id, ownerId: actor.ownerId, sessionId: actor.sessionId, kind, status: 'draft', createdAt: new Date(), expiresAt: new Date(Date.now() + 600000) })
        return id
      })
    },
    async submit(actor: PrivateActor, kind: 'create' | 'connect', input: Input) {
      if (!config || !client) throw new PdsError('unavailable')
      const trimmed = input.identifier.trim()
      const identifier = kind === 'create' ? creationHandle(trimmed, config) : validDid(trimmed) ? trimmed : trimmed.toLowerCase()
      if (!(validHandle(identifier) || (kind === 'connect' && validDid(identifier))) || input.password.length < 1 || input.password.length > 256 ||
        (input.authFactorToken?.length ?? 0) > 256 || (kind === 'create' && (input.password.length < 12 || !input.email || input.email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) ||
          !input.inviteCode || input.inviteCode.length > 256))) throw new PdsError('invalid')
      await db.transaction(async tx => {
        await lock(tx, actor)
        await ownedPersona(tx, actor, input.personaId)
        const recent = await tx.select({ id: schema.pdsOperation.id }).from(schema.pdsOperation).where(and(eq(schema.pdsOperation.ownerId, actor.ownerId),
          ne(schema.pdsOperation.status, 'draft'), gt(schema.pdsOperation.startedAt, new Date(Date.now() - 3600000))))
        if (recent.length >= 6) throw new PdsError('limited')
        const identities = await tx.select({ id: schema.hostedIdentity.id }).from(schema.hostedIdentity).innerJoin(schema.persona, eq(schema.hostedIdentity.personaId, schema.persona.id)).where(eq(schema.persona.ownerId, actor.ownerId))
        if (identities.length >= 20) throw new PdsError('limited')
        const [claimed] = await tx.update(schema.pdsOperation).set({ status: 'pending', personaId: input.personaId, handle: identifier, startedAt: new Date() })
          .where(and(eq(schema.pdsOperation.id, input.operationId), eq(schema.pdsOperation.ownerId, actor.ownerId), eq(schema.pdsOperation.sessionId, actor.sessionId),
            eq(schema.pdsOperation.kind, kind), eq(schema.pdsOperation.status, 'draft'), gt(schema.pdsOperation.expiresAt, new Date()))).returning()
        if (!claimed) throw new PdsError('expired')
      })
      let creationSucceeded = false
      try {
        const account = kind === 'create' ? await client.create({ handle: identifier, email: input.email!, password: input.password, inviteCode: input.inviteCode! }) :
          await client.connect({ identifier, password: input.password, authFactorToken: input.authFactorToken })
        creationSucceeded = kind === 'create'
        await db.transaction(async tx => {
          await lock(tx, actor)
          await ownedPersona(tx, actor, input.personaId)
          const [existing] = await tx.select({ id: schema.hostedIdentity.id, ownerId: schema.persona.ownerId }).from(schema.hostedIdentity)
            .innerJoin(schema.persona, eq(schema.hostedIdentity.personaId, schema.persona.id)).where(eq(schema.hostedIdentity.did, account.did)).limit(1)
          if (existing && existing.ownerId !== actor.ownerId) throw new PdsError('conflict')
          if (existing) await tx.update(schema.hostedIdentity).set({ personaId: input.personaId, handle: account.handle, pds: account.pds, controlVerifiedAt: new Date() }).where(eq(schema.hostedIdentity.id, existing.id))
          else {
            const [inserted] = await tx.insert(schema.hostedIdentity).values({ id: randomUUID(), personaId: input.personaId, ...account, connectedAt: new Date(), controlVerifiedAt: new Date() }).onConflictDoNothing().returning()
            if (!inserted) throw new PdsError('conflict')
          }
          await tx.update(schema.pdsOperation).set({ status: 'complete' }).where(eq(schema.pdsOperation.id, input.operationId))
          // A fresh authenticated connection reconciles an earlier uncertain create.
          await tx.update(schema.pdsOperation).set({ status: 'complete' }).where(and(eq(schema.pdsOperation.ownerId, actor.ownerId), eq(schema.pdsOperation.handle, account.handle), eq(schema.pdsOperation.status, 'uncertain')))
        })
      } catch (issue) {
        const knownRejection = issue instanceof PdsError && ['invalid', 'credentials', 'factor'].includes(issue.code)
        const status = kind === 'create' && (creationSucceeded || !knownRejection) ? 'uncertain' : 'rejected'
        await db.update(schema.pdsOperation).set({ status }).where(and(eq(schema.pdsOperation.id, input.operationId), eq(schema.pdsOperation.ownerId, actor.ownerId)))
        if (status === 'uncertain') throw new PdsError('uncertain')
        throw issue instanceof PdsError ? issue : new PdsError('unavailable')
      }
    },
    async move(actor: PrivateActor, identityId: string, personaId: string) {
      await db.transaction(async tx => {
        await lock(tx, actor)
        await ownedPersona(tx, actor, personaId)
        const [identity] = await tx.select({ id: schema.hostedIdentity.id }).from(schema.hostedIdentity).innerJoin(schema.persona, eq(schema.hostedIdentity.personaId, schema.persona.id))
          .where(and(eq(schema.hostedIdentity.id, identityId), eq(schema.persona.ownerId, actor.ownerId))).limit(1)
        if (!identity) throw new PdsError('invalid')
        await tx.update(schema.hostedIdentity).set({ personaId }).where(eq(schema.hostedIdentity.id, identityId))
      })
    },
    async detach(actor: PrivateActor, identityId: string) {
      await db.transaction(async tx => {
        await lock(tx, actor)
        const [identity] = await tx.select({ id: schema.hostedIdentity.id }).from(schema.hostedIdentity).innerJoin(schema.persona, eq(schema.hostedIdentity.personaId, schema.persona.id))
          .where(and(eq(schema.hostedIdentity.id, identityId), eq(schema.persona.ownerId, actor.ownerId))).limit(1)
        if (!identity) throw new PdsError('invalid')
        await tx.delete(schema.hostedIdentity).where(eq(schema.hostedIdentity.id, identityId))
      })
    }
  }
}
