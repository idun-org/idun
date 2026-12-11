import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { randomUUID } from 'node:crypto'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq } from 'drizzle-orm'
import { completeAltIdLogin } from '@idun/altid'
import { identityService } from '../src/lib/server/identity'
import { readConfig } from '../src/lib/server/config'
import { verificationStorage } from '../src/lib/server/verification/storage'
import * as schema from '../src/lib/server/db/schema'
const databaseUrl = process.env.IDUN_TEST_DATABASE_URL
const suite = databaseUrl ? describe : describe.skip
suite('verification persistence and browser binding against isolated PostgreSQL', () => {
  const connection = postgres(databaseUrl!, { max: 5, onnotice: () => {} })
  const db = drizzle(connection, { schema })
  const storage = verificationStorage(db)
  const userId = randomUUID()
  const sessionId = randomUUID()
  const replayIds: string[] = []
  beforeAll(async () => {
    await db.insert(schema.user).values({ id: userId, name: 'Verification fixture', email: `verification-${userId}@idun.example`, createdAt: new Date(), updatedAt: new Date() })
    await db.insert(schema.session).values({ id: sessionId, userId, token: randomUUID(), createdAt: new Date(), updatedAt: new Date(), expiresAt: new Date(Date.now() + 600000) })
  })
  afterAll(async () => {
    await db.delete(schema.user).where(eq(schema.user.id, userId))
    for (const id of replayIds) await db.delete(schema.verificationReplay).where(eq(schema.verificationReplay.id, id))
    await connection.end()
  })
  async function pending(options: { status?: string, expired?: boolean, personalClaims?: boolean } = {}) {
    const id = randomUUID()
    const code = randomUUID()
    const now = Date.now()
    await db.insert(schema.verificationTransaction).values({ id, userId, sessionId, provider: 'altid', environment: 'test', status: options.status ?? 'pending', createdAt: new Date(now - 1000), expiresAt: new Date(now + (options.expired ? -1 : 180000)), resumeQuery: '' })
    const store = storage.stores(id)
    const save = () => store.savePending({ responseCode: code, browserSessionId: sessionId, createdAt: now - 1000, expiresAt: now + 180000,
      presentation: { docType: 'eu.europa.ec.eudi.pid.1', validUntil: now + 600000, claims: options.personalClaims ? [{ namespace: 'test', element: 'full_name', value: 'Never persist this name' }] : [] } })
    return { id, code, store, save }
  }
  test('atomically accepts a replay reservation once across concurrent workers', async () => {
    const id = randomUUID()
    replayIds.push(id)
    const results = await Promise.all(Array.from({ length: 8 }, () => storage.replayGuard.consume(id, Date.now() + 180000)))
    expect(results.filter(Boolean)).toHaveLength(1)
  })
  test('completion is single-use and bound to the initiating browser', async () => {
    const value = await pending()
    await value.save()
    const result = await completeAltIdLogin({ responseCode: value.code, browserSessionId: sessionId, loginStore: value.store })
    expect(result.docType).toBe('eu.europa.ec.eudi.pid.1')
    await expect(completeAltIdLogin({ responseCode: value.code, browserSessionId: sessionId, loginStore: value.store })).rejects.toThrow()
    const [row] = await db.select().from(schema.verificationTransaction).where(eq(schema.verificationTransaction.id, value.id))
    expect(row?.result).toBeNull()
    expect(row?.completionHash).toBeNull()
  })
  test('wrong or missing browser binding burns the completion without verifying an account', async () => {
    for (const browserSessionId of [undefined, 'wrong-browser']) {
      const value = await pending()
      await value.save()
      await expect(completeAltIdLogin({ responseCode: value.code, browserSessionId, loginStore: value.store })).rejects.toThrow()
      await expect(completeAltIdLogin({ responseCode: value.code, browserSessionId: sessionId, loginStore: value.store })).rejects.toThrow()
    }
    expect(await db.select().from(schema.identityVerification).where(eq(schema.identityVerification.userId, userId))).toHaveLength(0)
  })
  test('cancelled, expired and non-minimized results are rejected', async () => {
    for (const options of [{ status: 'cancelled' }, { expired: true }, { personalClaims: true }]) {
      const value = await pending(options)
      await expect(value.save()).rejects.toThrow()
    }
  })
  test('test credentials cannot confer production status or claims', async () => {
    await db.insert(schema.identityVerification).values({ id: randomUUID(), userId, provider: 'altid', credentialType: 'eu.europa.ec.eudi.pid.1', environment: 'test', status: 'verified', verifiedAt: new Date(), expiresAt: new Date(Date.now() + 600000), assurance: 'synthetic-fixture' })
    const production = readConfig({ IDUN_ORIGIN: 'https://idun.example', IDUN_ENVIRONMENT: 'production', IDUN_ENABLE_PRODUCTION_VERIFICATION: 'true', IDUN_RELEASE_IDENTITY_CLAIMS: 'true' })
    expect(await identityService(db, production).current(userId)).toBeNull()
    expect((await identityService(db, production).claims(userId, ['idun:identity'], true)).identity_verified).toBe(false)
    const fixture = readConfig({ IDUN_RELEASE_IDENTITY_CLAIMS: 'true' })
    expect(await identityService(db, fixture).claims(userId, ['openid'], true)).toEqual({})
    expect(await identityService(db, fixture).claims(userId, ['idun:identity'], false)).toEqual({})
  })
})
