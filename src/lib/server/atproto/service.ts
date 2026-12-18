import { createHash, randomUUID } from 'node:crypto'
import { and, eq, gt, gte } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import * as schema from '../db/schema'
import type { IdunConfig } from '../config'
import { runOAuthWorker } from './bridge'
import { accountIdentifier, type BeginResult, type MetadataResult, type ProofIdentity, type WorkerRequest, type WorkerResult } from './protocol'
import { personaService } from '../personas'

const hash = (value: string) => createHash('sha256').update(value).digest('hex')
type Context = { ownerId: string, sessionId: string }
export type OAuthWorker = (request: WorkerRequest) => Promise<WorkerResult>

export function socialService(db: PostgresJsDatabase<typeof schema>, config: IdunConfig, suppliedWorker?: OAuthWorker) {
  const enabled = config.atprotoEnabled && !!config.atprotoKeyFile
  const worker: OAuthWorker = suppliedWorker ?? (request => runOAuthWorker(config.atprotoNodeBinary, request))
  const base = { origin: config.origin, keyFile: config.atprotoKeyFile || '' }
  const binding = (context: Context, id: string) => hash(JSON.stringify([context.ownerId, context.sessionId, id]))
  let metadata: Promise<MetadataResult> | undefined
  async function requireOwner(context: Context) {
    if (!enabled) throw new Error('Account connections are not enabled')
    const [nested] = await db.select({ id: schema.persona.id }).from(schema.persona).where(eq(schema.persona.principalId, context.ownerId)).limit(1)
    const [ownerSession] = await db.select({ id: schema.session.id, verified: schema.user.emailVerified }).from(schema.session).innerJoin(schema.user, eq(schema.session.userId, schema.user.id)).where(and(eq(schema.session.id, context.sessionId), eq(schema.session.userId, context.ownerId), gt(schema.session.expiresAt, new Date()))).limit(1)
    if (nested || !ownerSession?.verified) throw new Error('Verified private account session required')
  }
  async function ownedPersona(context: Context, id: string) {
    const [persona] = await db.select({ id: schema.persona.id }).from(schema.persona).where(and(eq(schema.persona.id, id), eq(schema.persona.ownerId, context.ownerId))).limit(1)
    if (!persona) throw new Error('Choose one of your private personas')
  }
  return {
    enabled,
    metadata() {
      if (!enabled) throw new Error('Account connections are not enabled')
      if (metadata) return metadata
      const pending = worker({ ...base, action: 'metadata' }) as Promise<MetadataResult>
      metadata = pending
      void pending.catch(() => {
        if (metadata === pending) metadata = undefined
      })
      return pending
    },
    async personas(context: Context) {
      await requireOwner(context)
      return db.select({ id: schema.persona.id, label: schema.persona.label }).from(schema.persona).where(eq(schema.persona.ownerId, context.ownerId))
    },
    async createPersona(context: Context, label: string) {
      await requireOwner(context)
      const current = await db.select({ id: schema.persona.id }).from(schema.persona).where(eq(schema.persona.ownerId, context.ownerId)).limit(20)
      if (current.length >= 20) throw new Error('Persona limit reached')
      await personaService(db).create(context.ownerId, label)
    },
    async list(context: Context) {
      await requireOwner(context)
      return db.select({ id: schema.hostedIdentity.id, did: schema.hostedIdentity.did, handle: schema.hostedIdentity.handle, pds: schema.hostedIdentity.pds, label: schema.persona.label }).from(schema.hostedIdentity).innerJoin(schema.persona, eq(schema.hostedIdentity.personaId, schema.persona.id)).where(eq(schema.persona.ownerId, context.ownerId))
    },
    async disconnect(context: Context, id: string) {
      await requireOwner(context)
      await db.transaction(async tx => {
        const [identity] = await tx.select({ id: schema.hostedIdentity.id }).from(schema.hostedIdentity).innerJoin(schema.persona, eq(schema.hostedIdentity.personaId, schema.persona.id)).where(and(eq(schema.hostedIdentity.id, id), eq(schema.persona.ownerId, context.ownerId))).limit(1)
        if (identity) await tx.delete(schema.hostedIdentity).where(eq(schema.hostedIdentity.id, identity.id))
      })
    },
    async begin(context: Context, value: string, personaId: string) {
      await requireOwner(context)
      await ownedPersona(context, personaId)
      const identifier = accountIdentifier(value)
      const now = new Date()
      const id = randomUUID()
      await db.transaction(async tx => {
        await tx.select({ id: schema.user.id }).from(schema.user).where(eq(schema.user.id, context.ownerId)).for('update')
        const recent = await tx.select({ id: schema.atprotoFlow.id }).from(schema.atprotoFlow).where(and(eq(schema.atprotoFlow.ownerId, context.ownerId), gte(schema.atprotoFlow.createdAt, new Date(now.getTime() - 10 * 60_000)))).limit(5)
        if (recent.length >= 5) throw new Error('Too many connection attempts. Try again in ten minutes.')
        await tx.insert(schema.atprotoFlow).values({ id, ownerId: context.ownerId, sessionId: context.sessionId, personaId, status: 'starting', createdAt: now, expiresAt: new Date(now.getTime() + 10 * 60_000) })
      })
      try {
        const result = await worker({ ...base, action: 'begin', identifier, binding: binding(context, id) }) as BeginResult
        const url = new URL(result.url)
        if (url.protocol !== 'https:' || url.username || url.password || !/^[a-f0-9]{64}$/.test(result.stateHash) || result.encryptedState.length > 512 * 1024) throw new Error('Invalid authorization response')
        await db.update(schema.atprotoFlow).set({ stateHash: result.stateHash, encryptedState: result.encryptedState, status: 'pending' }).where(eq(schema.atprotoFlow.id, id))
        return result.url
      } catch {
        await db.update(schema.atprotoFlow).set({ status: 'failed', encryptedState: null }).where(eq(schema.atprotoFlow.id, id))
        throw new Error('Could not start the connection. Check the handle and try again.')
      }
    },
    async complete(context: Context, query: string) {
      await requireOwner(context)
      if (query.length > 8192) throw new Error('Invalid callback')
      const params = new URLSearchParams(query)
      const state = params.get('state')
      if (!state || state.length > 1024 || params.getAll('state').length !== 1) throw new Error('Invalid callback')
      const flow = await db.transaction(async tx => {
        const [flow] = await tx.select().from(schema.atprotoFlow).where(and(eq(schema.atprotoFlow.ownerId, context.ownerId), eq(schema.atprotoFlow.sessionId, context.sessionId), eq(schema.atprotoFlow.stateHash, hash(state)), eq(schema.atprotoFlow.status, 'pending'), gt(schema.atprotoFlow.expiresAt, new Date()))).for('update')
        if (!flow?.encryptedState) throw new Error('Connection expired or already used')
        await tx.update(schema.atprotoFlow).set({ status: 'consumed', encryptedState: null }).where(eq(schema.atprotoFlow.id, flow.id))
        return flow
      })
      const identity = await worker({ ...base, action: 'complete', params: query, binding: binding(context, flow.id), encryptedState: flow.encryptedState! }) as ProofIdentity
      if (!/^did:(plc:[a-z2-7]{24}|web:[A-Za-z0-9._:%-]+)$/.test(identity.did) || !identity.handle || accountIdentifier(identity.handle).startsWith('did:')) throw new Error('Invalid account proof')
      const pds = new URL(identity.pds)
      if (pds.protocol !== 'https:' || pds.origin !== identity.pds) throw new Error('Invalid account proof')
      await requireOwner(context)
      await db.transaction(async tx => {
        const [owned] = await tx.select({ id: schema.persona.id }).from(schema.persona).where(and(eq(schema.persona.id, flow.personaId), eq(schema.persona.ownerId, context.ownerId))).for('update')
        if (!owned) throw new Error('Persona no longer available')
        const [inserted] = await tx.insert(schema.hostedIdentity).values({ id: randomUUID(), personaId: flow.personaId, did: identity.did, handle: identity.handle!, pds: identity.pds, connectedAt: new Date(), controlVerifiedAt: new Date() }).onConflictDoNothing().returning({ id: schema.hostedIdentity.id })
        if (!inserted) {
          const [existing] = await tx.select({ id: schema.hostedIdentity.id, ownerId: schema.persona.ownerId }).from(schema.hostedIdentity).innerJoin(schema.persona, eq(schema.hostedIdentity.personaId, schema.persona.id)).where(eq(schema.hostedIdentity.did, identity.did)).limit(1)
          if (!existing || existing.ownerId !== context.ownerId) throw new Error('This account cannot be connected')
          await tx.update(schema.hostedIdentity).set({ personaId: flow.personaId, handle: identity.handle!, pds: identity.pds, controlVerifiedAt: new Date() }).where(eq(schema.hostedIdentity.id, existing.id))
        }
      })
    }
  }
}
