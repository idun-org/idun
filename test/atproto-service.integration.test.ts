import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { createHash, randomUUID } from 'node:crypto'
import { and, eq, inArray } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { readConfig } from '../src/lib/server/config'
import { personaService } from '../src/lib/server/personas'
import { socialService, type OAuthWorker } from '../src/lib/server/atproto/service'
import * as schema from '../src/lib/server/db/schema'

const databaseUrl = process.env.IDUN_TEST_DATABASE_URL
const suite = databaseUrl ? describe : describe.skip
suite('private AT Protocol ownership and one-use OAuth transactions', () => {
  const sql = postgres(databaseUrl!, { max: 5, onnotice: () => {} })
  const db = drizzle(sql, { schema })
  const config = readConfig({ IDUN_ORIGIN: 'https://idun.test', IDUN_ATPROTO_ENABLED: 'true', IDUN_ATPROTO_KEY_FILE: '/fixture/client.json' })
  const owners: string[] = []
  const principals: string[] = []
  let actor: { ownerId: string, sessionId: string }
  let other: typeof actor
  let personaId = ''
  let otherPersona = ''
  let alternateSession: typeof actor
  const did = 'did:plc:aaaaaaaaaaaaaaaaaaaaaaaa'
  const states = new Map<string, string>()
  let exchanges = 0
  const worker: OAuthWorker = async request => {
    if (request.action === 'begin') {
      const state = randomUUID()
      states.set(request.binding, state)
      return { url: 'https://bsky.social/oauth/authorize?state=' + state, stateHash: createHash('sha256').update(state).digest('hex'), encryptedState: 'opaque-encrypted-fixture' }
    }
    if (request.action === 'complete') {
      exchanges++
      return { did, handle: 'alice.bsky.social', pds: 'https://bsky.social', grantRevoked: true }
    }
    return { metadata: {}, jwks: { keys: [] } }
  }
  const service = socialService(db, config, worker)
  async function owner() {
    const ownerId = randomUUID()
    const sessionId = randomUUID()
    const now = new Date()
    await db.insert(schema.user).values({ id: ownerId, email: randomUUID() + '@idun.example', name: 'Synthetic private account', emailVerified: true, createdAt: now, updatedAt: now })
    owners.push(ownerId)
    await db.insert(schema.session).values({ id: sessionId, userId: ownerId, token: randomUUID(), expiresAt: new Date(Date.now() + 3600000), createdAt: now, updatedAt: now })
    return { ownerId, sessionId }
  }
  async function persona(ownerId: string) {
    const result = await personaService(db).create(ownerId, 'Private fixture persona')
    principals.push(result.principalId)
    return result.id
  }
  const params = (url: string) => new URLSearchParams({ state: new URL(url).searchParams.get('state')!, code: 'synthetic-code', iss: 'https://bsky.social' }).toString()
  beforeAll(async () => {
    actor = await owner()
    other = await owner()
    personaId = await persona(actor.ownerId)
    otherPersona = await persona(other.ownerId)
    const now = new Date()
    alternateSession = { ownerId: actor.ownerId, sessionId: randomUUID() }
    await db.insert(schema.session).values({ id: alternateSession.sessionId, userId: actor.ownerId, token: randomUUID(), expiresAt: new Date(Date.now() + 3600000), createdAt: now, updatedAt: now })
  })
  afterAll(async () => {
    if (principals.length) {
      const personas = await db.select({ id: schema.persona.id }).from(schema.persona).where(inArray(schema.persona.principalId, principals))
      if (personas.length) await db.delete(schema.hostedIdentity).where(inArray(schema.hostedIdentity.personaId, personas.map(p => p.id)))
      await db.delete(schema.user).where(inArray(schema.user.id, principals))
    }
    if (owners.length) await db.delete(schema.user).where(inArray(schema.user.id, owners))
    await sql.end()
  })
  test('foreign persona choices and principal sessions cannot initiate owner linking', async () => {
    await expect(service.begin(actor, 'alice.bsky.social', otherPersona)).rejects.toThrow()
    await expect(service.begin({ ownerId: principals[0]!, sessionId: actor.sessionId }, 'alice.bsky.social', personaId)).rejects.toThrow()
    expect(await service.list(other)).toEqual([])
  })
  test('metadata retries transient failures and caches the successful result', async () => {
    const result = { metadata: { client_id: 'https://idun.test/.well-known/atproto-client-metadata.json' }, jwks: { keys: [] } }
    let calls = 0
    const metadataWorker: OAuthWorker = async request => {
      if (request.action !== 'metadata') throw new Error('Unexpected worker action')
      if (++calls === 1) throw new Error('Account connection is busy')
      return result
    }
    const metadataService = socialService(db, config, metadataWorker)
    const failed = metadataService.metadata()
    expect(metadataService.metadata()).toBe(failed)
    await expect(failed).rejects.toThrow('busy')
    const loaded = metadataService.metadata()
    await expect(loaded).resolves.toEqual(result)
    expect(metadataService.metadata()).toBe(loaded)
    expect(calls).toBe(2)
  })
  test('another owner or another session cannot consume a pending callback', async () => {
    const url = await service.begin(actor, 'alice.bsky.social', personaId)
    await expect(service.complete(other, params(url))).rejects.toThrow()
    await expect(service.complete(alternateSession, params(url))).rejects.toThrow()
    await service.complete(actor, params(url))
    const identities = await service.list(actor)
    expect(identities).toHaveLength(1)
    expect(identities[0]!.did).toBe(did)
    expect(identities[0]).not.toHaveProperty('ownerId')
    expect(identities[0]).not.toHaveProperty('accessToken')
  })
  test('simultaneous callbacks permit exactly one exchange and erase encrypted state', async () => {
    const url = await service.begin(actor, 'alice.bsky.social', personaId)
    const before = exchanges
    const results = await Promise.allSettled([service.complete(actor, params(url)), service.complete(actor, params(url))])
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1)
    expect(exchanges - before).toBe(1)
    const [flow] = await db.select().from(schema.atprotoFlow).where(eq(schema.atprotoFlow.stateHash, createHash('sha256').update(new URL(url).searchParams.get('state')!).digest('hex')))
    expect(flow!.status).toBe('consumed')
    expect(flow!.encryptedState).toBeNull()
  })
  test('a valid proof cannot silently take another owners existing DID', async () => {
    const url = await service.begin(other, 'alice.bsky.social', otherPersona)
    await expect(service.complete(other, params(url))).rejects.toThrow('cannot be connected')
    expect(await service.list(other)).toHaveLength(0)
    expect(await service.list(actor)).toHaveLength(1)
  })
  test('deleting a selected persona or expiring a flow prevents connection', async () => {
    const fresh = await owner()
    const selected = await persona(fresh.ownerId)
    const url = await service.begin(fresh, 'alice.bsky.social', selected)
    await db.delete(schema.user).where(eq(schema.user.id, principals.at(-1)!))
    await expect(service.complete(fresh, params(url))).rejects.toThrow()
    const another = await persona(fresh.ownerId)
    const expired = await service.begin(fresh, 'alice.bsky.social', another)
    await db.update(schema.atprotoFlow).set({ expiresAt: new Date(Date.now() - 1000) }).where(and(eq(schema.atprotoFlow.ownerId, fresh.ownerId), eq(schema.atprotoFlow.status, 'pending')))
    await expect(service.complete(fresh, params(expired))).rejects.toThrow()
  })
  test('parallel start attempts cannot overrun the five-per-ten-minute quota', async () => {
    const fresh = await owner()
    const selected = await persona(fresh.ownerId)
    const result = await Promise.allSettled(Array.from({ length: 7 }, () => service.begin(fresh, 'alice.bsky.social', selected)))
    expect(result.filter(item => item.status === 'fulfilled')).toHaveLength(5)
  })
  test('foreign disconnect is inert and owner disconnect preserves persona and PDS account', async () => {
    const [identity] = await service.list(actor)
    await service.disconnect(other, identity!.id)
    expect(await service.list(actor)).toHaveLength(1)
    await service.disconnect(actor, identity!.id)
    expect(await service.list(actor)).toHaveLength(0)
    expect(await service.personas(actor)).toHaveLength(1)
  })
})
