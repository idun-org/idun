import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { randomUUID } from 'node:crypto'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq } from 'drizzle-orm'
import * as schema from '../src/lib/server/db/schema'
import { personaService } from '../src/lib/server/personas'
import { pdsClient, PdsError, readPdsConfig, type PdsConfig } from '../src/lib/server/pds/client'
import { pdsService, type PrivateActor } from '../src/lib/server/pds/service'

const databaseUrl = process.env.IDUN_TEST_DATABASE_URL
const suite = databaseUrl ? describe : describe.skip
// Explicit XRPC contract fixture, not a real PDS or public PLC directory. The
// database, session/ownership checks and concurrent one-use operations are real.
suite('private hosted identities — PostgreSQL and bounded XRPC contract fixture', () => {
  const connection = postgres(databaseUrl!, { max: 5, onnotice: () => {} })
  const db = drizzle(connection, { schema })
  const config: PdsConfig = { origin: 'https://pds.synthetic.example', domains: ['idun.test'] }
  const actors: PrivateActor[] = []
  const personas: { id: string, principalId: string }[] = []
  const calls: { method: string, data: Record<string, string>, authorization: string }[] = []
  const accounts = new Map<string, { did: string, handle: string, password: string }>()
  const sessions = new Map<string, { did: string, handle: string }>()
  let sequence = 0
  let failAfterCreate = false
  let failCreateReply = false
  let expireOwnerAfterCreate = false
  const rpc: typeof fetch = Object.assign(async (input: RequestInfo | URL, init?: RequestInit) => {
    expect(new URL(String(input)).origin).toBe(config.origin)
    expect(init?.redirect).toBe('error')
    const method = new URL(String(input)).pathname.split('.').at(-1)!
    const data = init?.body ? JSON.parse(String(init.body)) : {}
    const authorization = new Headers(init?.headers).get('authorization') ?? ''
    calls.push({ method, data, authorization })
    if (method === 'createAccount') {
      expect(Object.keys(data).sort()).toEqual(['email', 'handle', 'inviteCode', 'password'])
      if (data.inviteCode !== 'synthetic-invite') return Response.json({ error: 'InvalidInviteCode' }, { status: 400 })
      const did = `did:plc:${'a'.repeat(23)}${String.fromCharCode(97 + sequence++)}`
      const account = { did, handle: data.handle, password: data.password }
      accounts.set(account.handle, account)
      sessions.set(`access-${did}`, account)
      if (failCreateReply) throw new Error('simulated lost create response')
      return Response.json({ ...account, accessJwt: `access-${did}`, refreshJwt: `refresh-${did}` })
    }
    if (method === 'createSession') {
      const account = [...accounts.values()].find(account => account.handle === data.identifier || account.did === data.identifier)
      if (!account || data.password !== account.password) return Response.json({ error: 'AuthenticationRequired' }, { status: 401 })
      sessions.set(`access-${account.did}`, account)
      return Response.json({ did: account.did, handle: account.handle, accessJwt: `access-${account.did}`, refreshJwt: `refresh-${account.did}` })
    }
    if (method === 'getSession') {
      if (failAfterCreate) return Response.json({ error: 'AuthenticationRequired' }, { status: 401 })
      const account = sessions.get(authorization.replace('Bearer ', ''))!
      if (expireOwnerAfterCreate) await db.update(schema.session).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(schema.session.id, actors[0]!.sessionId))
      return Response.json({ ...account, active: true, didDoc: { id: account.did, service: [{ id: '#atproto_pds', serviceEndpoint: config.origin }] } })
    }
    if (method === 'deleteSession') {
      expect(init?.method).toBe('POST')
      expect(init?.body).toBeUndefined()
      expect(authorization.startsWith('Bearer refresh-')).toBe(true)
      sessions.delete(authorization.replace('Bearer refresh-', 'access-'))
      return new Response(null, { status: 200 })
    }
    throw new Error('Unexpected XRPC route')
  }, { preconnect: () => {} }) as typeof fetch
  const client = pdsClient(config, rpc)
  const service = pdsService(db, config, client)
  const password = 'Synthetic-PDS-password-12345'
  beforeAll(async () => {
    for (const verified of [true, true, false]) {
      const ownerId = randomUUID()
      const sessionId = randomUUID()
      await db.insert(schema.user).values({ id: ownerId, email: `private-owner-${ownerId}@idun.example`, name: 'Private owner name', emailVerified: verified, createdAt: new Date(), updatedAt: new Date() })
      await db.insert(schema.session).values({ id: sessionId, userId: ownerId, token: randomUUID(), createdAt: new Date(), updatedAt: new Date(), expiresAt: new Date(Date.now() + 3600000) })
      actors.push({ ownerId, sessionId })
    }
    personas.push(await personaService(db).create(actors[0]!.ownerId, 'Private persona one'))
    personas.push(await personaService(db).create(actors[0]!.ownerId, 'Private persona two'))
    personas.push(await personaService(db).create(actors[1]!.ownerId, 'Different owner'))
  })
  afterAll(async () => {
    for (const actor of actors) {
      const inventory = actor === actors[2] ? null : await service.list(actor)
      for (const identity of inventory?.identities ?? []) await service.detach(actor, identity.id)
    }
    for (const persona of personas) await db.delete(schema.user).where(eq(schema.user.id, persona.principalId))
    for (const actor of actors) await db.delete(schema.user).where(eq(schema.user.id, actor.ownerId))
    await connection.end()
  })
  async function create(index: number, handle: string, overrides: Record<string, string> = {}) {
    return service.submit(actors[0]!, 'create', { operationId: await service.intent(actors[0]!, 'create'), personaId: personas[index]!.id, identifier: handle,
      password, email: `separate-${handle}@example.test`, inviteCode: 'synthetic-invite', ...overrides })
  }
  test('configuration is opt-in and accepts only a fixed origin and approved domains', () => {
    expect(readPdsConfig({}, 'production')).toBeNull()
    expect(() => readPdsConfig({ IDUN_PDS_ENABLED: 'true', IDUN_PDS_ORIGIN: 'http://pds.idun.org', IDUN_PDS_HANDLE_DOMAINS: 'idun.org' }, 'production')).toThrow()
    expect(() => readPdsConfig({ IDUN_PDS_ENABLED: 'true', IDUN_PDS_ORIGIN: 'https://pds.idun.org/redirect', IDUN_PDS_HANDLE_DOMAINS: 'idun.org' }, 'production')).toThrow()
    expect(readPdsConfig({ IDUN_PDS_ENABLED: 'true', IDUN_PDS_HANDLE_DOMAINS: '.idun.org' }, 'production')?.domains).toEqual(['idun.org'])
  })
  test('creates separate DIDs under two private personas and releases no owner data to the PDS', async () => {
    await create(0, 'alpha.idun.test')
    await create(1, 'bravo.idun.test')
    const inventory = await service.list(actors[0]!)
    expect(inventory.identities).toHaveLength(2)
    expect(new Set(inventory.identities.map(account => account.did)).size).toBe(2)
    expect(new Set(inventory.identities.map(account => account.personaId)).size).toBe(2)
    expect(sessions.size).toBe(0)
    const upstream = JSON.stringify(calls)
    for (const value of [...actors.flatMap(actor => [actor.ownerId, actor.sessionId]), ...personas.flatMap(persona => [persona.id, persona.principalId]), 'Private owner name', 'Private persona one']) expect(upstream).not.toContain(value)
    const stored = JSON.stringify({ inventory, operations: await db.select().from(schema.pdsOperation) })
    for (const value of [password, 'synthetic-invite', 'access-did:', 'refresh-did:', 'separate-alpha']) expect(stored).not.toContain(value)
    expect((await service.list(actors[1]!)).identities).toEqual([])
  })
  test('rejects forged owners, sessions, personas and unconfirmed private accounts before any PDS request', async () => {
    const before = calls.length
    await expect(service.list({ ...actors[0]!, sessionId: actors[1]!.sessionId })).rejects.toBeInstanceOf(PdsError)
    await expect(service.intent(actors[2]!, 'create')).rejects.toBeInstanceOf(PdsError)
    await expect(create(2, 'foreign.idun.test')).rejects.toBeInstanceOf(PdsError)
    await expect(create(0, 'alpha.attacker.example')).rejects.toBeInstanceOf(PdsError)
    expect(calls.length).toBe(before)
  })
  test('an operation is browser-session bound and atomically single-use across concurrent submissions', async () => {
    const operationId = await service.intent(actors[0]!, 'create')
    const input = { operationId, personaId: personas[0]!.id, identifier: 'charlie.idun.test', password, email: 'separate-charlie@example.test', inviteCode: 'synthetic-invite' }
    await expect(service.submit(actors[1]!, 'create', input)).rejects.toBeInstanceOf(PdsError)
    const before = calls.filter(call => call.method === 'createAccount').length
    const results = await Promise.allSettled([service.submit(actors[0]!, 'create', input), service.submit(actors[0]!, 'create', input)])
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1)
    expect(calls.filter(call => call.method === 'createAccount').length).toBe(before + 1)
  })
  test('moving and removing a private entry never changes the PDS or another owner inventory', async () => {
    const identity = (await service.list(actors[0]!)).identities[0]!
    const before = calls.length
    await expect(service.move(actors[1]!, identity.id, personas[2]!.id)).rejects.toBeInstanceOf(PdsError)
    await expect(service.detach(actors[1]!, identity.id)).rejects.toBeInstanceOf(PdsError)
    await service.move(actors[0]!, identity.id, personas[1]!.id)
    expect((await service.list(actors[0]!)).identities.find(item => item.id === identity.id)?.did).toBe(identity.did)
    await service.detach(actors[0]!, identity.id)
    expect(accounts.has(identity.handle)).toBe(true)
    expect(calls.length).toBe(before)
  })
  test('proves control of a hosted account before reconnecting it and never transfers another owner connection', async () => {
    const first = [...accounts.values()][0]!
    const operationId = await service.intent(actors[0]!, 'connect')
    await expect(service.submit(actors[0]!, 'connect', { operationId, personaId: personas[0]!.id, identifier: first.handle, password: 'wrong-password' })).rejects.toBeInstanceOf(PdsError)
    await service.submit(actors[0]!, 'connect', { operationId: await service.intent(actors[0]!, 'connect'), personaId: personas[0]!.id, identifier: first.did, password })
    const otherOwnerIntent = await service.intent(actors[1]!, 'connect')
    await expect(service.submit(actors[1]!, 'connect', { operationId: otherOwnerIntent, personaId: personas[2]!.id, identifier: first.did, password })).rejects.toBeInstanceOf(PdsError)
    expect((await service.list(actors[1]!)).identities).toEqual([])
    expect(sessions.size).toBe(0)
  })
  test('a lost creation reply is not retried and fresh control proof can reconcile the private entry', async () => {
    // Reset the local test-only rate window for this failure scenario.
    await db.update(schema.pdsOperation).set({ startedAt: new Date(Date.now() - 7200000) }).where(eq(schema.pdsOperation.ownerId, actors[0]!.ownerId))
    failCreateReply = true
    const operationId = await service.intent(actors[0]!, 'create')
    const input = { operationId, personaId: personas[0]!.id, identifier: 'delta.idun.test', password, email: 'delta@example.test', inviteCode: 'synthetic-invite' }
    try { await expect(service.submit(actors[0]!, 'create', input)).rejects.toBeInstanceOf(PdsError) } finally { failCreateReply = false }
    expect((await service.list(actors[0]!)).unresolved.map(operation => operation.handle)).toContain('delta.idun.test')
    const before = calls.length
    await expect(service.submit(actors[0]!, 'create', input)).rejects.toBeInstanceOf(PdsError)
    expect(calls.length).toBe(before)
    await service.submit(actors[0]!, 'connect', { operationId: await service.intent(actors[0]!, 'connect'), personaId: personas[0]!.id, identifier: 'delta.idun.test', password })
    expect((await service.list(actors[0]!)).unresolved).toEqual([])
  })
  test('a failure after account creation remains uncertain and revokes the proof session when available', async () => {
    failAfterCreate = true
    try { await expect(create(0, 'echo.idun.test')).rejects.toMatchObject({ code: 'uncertain' }) } finally { failAfterCreate = false }
    expect((await service.list(actors[0]!)).unresolved.map(operation => operation.handle)).toContain('echo.idun.test')
    expect(calls.at(-1)?.method).toBe('deleteSession')
  })
  test('a session lost after successful PDS creation cannot misclassify the account as rejected', async () => {
    expireOwnerAfterCreate = true
    try { await expect(create(0, 'foxtrot.idun.test')).rejects.toMatchObject({ code: 'uncertain' }) }
    finally {
      expireOwnerAfterCreate = false
      await db.update(schema.session).set({ expiresAt: new Date(Date.now() + 3600000) }).where(eq(schema.session.id, actors[0]!.sessionId))
    }
    expect((await service.list(actors[0]!)).unresolved.map(operation => operation.handle)).toContain('foxtrot.idun.test')
  })
})
