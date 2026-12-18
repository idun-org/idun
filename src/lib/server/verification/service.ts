import * as env from '$app/env/private'
import { randomUUID } from 'node:crypto'
import { and, eq, gt, inArray, sql } from 'drizzle-orm'
import { config, runtime } from '../runtime'
import { identityVerification, verificationTransaction } from '../db/schema'
import { createAltIdProvider, altIdAvailable } from './altid'

import type { VerificationStatus } from './provider'
import { verificationStorage, completionHash as hash } from './storage'
const db = runtime?.db
export const verificationAvailable = altIdAvailable(env, config)
export const recipientName = env.ALTID_RECIPIENT_NAME ?? ''
const storage = db ? verificationStorage(db) : null
const provider = storage ? createAltIdProvider(env, config, storage.stores, storage.replayGuard, async (id, sessionId) => {
  const row = await getTransaction(id, sessionId)
  return row ? { status: row.status as VerificationStatus, expiresAt: row.expiresAt } : null
}) : null

export async function startVerification(userId: string, sessionId: string, userAgent: string, resumeQuery: string) {
  if (!db || !provider || !verificationAvailable) throw new Error('AltID is not configured')
  const id = randomUUID()
  const cancelledIds = await db.transaction(async (tx) => {
    // Serialize admission across every auth session for this account; limit creates even if wallet setup fails.
    await tx.execute(sql`SELECT id FROM "user" WHERE id = ${userId} FOR UPDATE`)
    await tx.execute(sql`SELECT id FROM session WHERE id = ${sessionId} FOR UPDATE`)
    const recent = await tx.select({ id: verificationTransaction.id }).from(verificationTransaction).where(and(eq(verificationTransaction.userId, userId), gt(verificationTransaction.createdAt, new Date(Date.now() - 60000)))).limit(3)
    if (recent.length >= 3) throw new Error('Too many verification attempts')
    const cancelled = await tx.update(verificationTransaction).set({ status: 'cancelled', result: null, completionHash: null }).where(and(eq(verificationTransaction.sessionId, sessionId), inArray(verificationTransaction.status, ['pending', 'received']))).returning({ id: verificationTransaction.id })
    await tx.insert(verificationTransaction).values({ id, userId, sessionId, provider: 'altid', environment: config.environment, status: 'pending', createdAt: new Date(), expiresAt: new Date(Date.now() + 180000), resumeQuery })
    return cancelled.map((row) => row.id)
  })
  for (const cancelledId of cancelledIds) provider.cancel(cancelledId)
  try {
    const started = await provider.start({ transactionId: id, browserSessionId: sessionId, userAgent })
    const [current] = await db.select({ status: verificationTransaction.status }).from(verificationTransaction).where(eq(verificationTransaction.id, id)).limit(1)
    if (current?.status !== 'pending') throw new Error('Verification transaction superseded')
    return { id, ...started }
  } catch (error) {
    provider.cancel(id)
    await db.update(verificationTransaction).set({ status: 'failed' }).where(and(eq(verificationTransaction.id, id), eq(verificationTransaction.status, 'pending')))
    throw error
  }
}
export async function getTransaction(id: string, sessionId?: string) {
  if (!db) return null
  const [row] = await db.select().from(verificationTransaction).where(and(eq(verificationTransaction.id, id), sessionId ? eq(verificationTransaction.sessionId, sessionId) : undefined)).limit(1)
  if (!row) return null
  if (row.expiresAt <= new Date() && ['pending', 'received'].includes(row.status)) {
    await db.update(verificationTransaction).set({ status: 'expired', result: null, completionHash: null }).where(and(eq(verificationTransaction.id, id), inArray(verificationTransaction.status, ['pending', 'received'])))
    return { ...row, status: 'expired' }
  }
  return row
}
export async function requestObject(id: string) {
  const row = await getTransaction(id)
  return row?.status === 'pending' ? provider?.request(id) : null
}
export async function receivePresentation(id: string, response: string) {
  if (!db || !provider || (await getTransaction(id))?.status !== 'pending') throw new Error('Transaction unavailable')
  try { return await provider.receive(id, response) }
  catch (error) {
    await db.update(verificationTransaction).set({ status: 'failed', result: null, completionHash: null }).where(and(eq(verificationTransaction.id, id), eq(verificationTransaction.status, 'pending')))
    throw error
  }
}
export async function completeVerification(code: string, userId?: string, sessionId?: string) {
  if (!db || !provider) throw new Error('Database unavailable')
  // Read only the transaction binding; result consumption is an atomic CTE in the adapter store.
  const [row] = await db.select().from(verificationTransaction).where(eq(verificationTransaction.completionHash, hash(code))).limit(1)
  const verified = await provider.consume(code, sessionId)
  if (!row || !userId || row.userId !== userId || row.sessionId !== sessionId || row.environment !== config.environment) throw new Error('Verification binding failed')
  await db.transaction(async (tx) => {
    const [changed] = await tx.update(verificationTransaction).set({ status: 'completed' }).where(and(eq(verificationTransaction.id, row.id), eq(verificationTransaction.status, 'failed'), gt(verificationTransaction.expiresAt, new Date()))).returning()
    if (!changed) throw new Error('Verification expired')
    await tx.insert(identityVerification).values({ id: randomUUID(), userId, provider: verified.provider, credentialType: verified.credentialType, environment: config.environment, status: 'verified', verifiedAt: new Date(), expiresAt: verified.expiresAt, assurance: verified.assurance })
  })
  return row.resumeQuery
}
export async function cancelVerification(id: string, sessionId: string) {
  if (!db) return
  await db.update(verificationTransaction).set({ status: 'cancelled', result: null, completionHash: null }).where(and(eq(verificationTransaction.id, id), eq(verificationTransaction.sessionId, sessionId), inArray(verificationTransaction.status, ['pending', 'received'])))
  provider?.cancel(id)
}

export async function verificationStatus(id: string, browserSessionId: string) {
  return provider?.status(id, browserSessionId) ?? null
}
