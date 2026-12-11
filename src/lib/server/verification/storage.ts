import { createHash } from 'node:crypto'
import { and, eq, gt, sql } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import type { AltIdLoginStore } from '@idun/altid'
import type { ReplayGuard } from '@idun/eudi-verifier'
import * as schema from '../db/schema'
export const completionHash = (value: string) => createHash('sha256').update(value).digest('hex')

export function verificationStorage(db: PostgresJsDatabase<typeof schema>) {
  const { verificationTransaction, verificationReplay } = schema
  return {
    stores: (transactionId: string): AltIdLoginStore => ({
      async savePending(pending) {
        const result = pending.presentation
        if (!result.validUntil || result.claims.length) throw new Error('Only minimized validated results may be persisted')
        const rows = await db.update(verificationTransaction).set({ status: 'received', completionHash: completionHash(pending.responseCode), result: { docType: result.docType, validUntil: result.validUntil } })
          .where(and(eq(verificationTransaction.id, transactionId), eq(verificationTransaction.sessionId, pending.browserSessionId), eq(verificationTransaction.status, 'pending'), gt(verificationTransaction.expiresAt, new Date()))).returning()
        if (rows.length !== 1) throw new Error('Transaction unavailable')
      },
      async takePending(code) {
        const result = await db.execute(sql`
          WITH taken AS (
            SELECT id, session_id, created_at, expires_at, result FROM verification_transaction
            WHERE completion_hash = ${completionHash(code)} AND status = 'received' FOR UPDATE
          ), burned AS (
            UPDATE verification_transaction SET completion_hash = NULL, result = NULL, status = 'failed'
            WHERE id IN (SELECT id FROM taken) RETURNING id
          ) SELECT taken.* FROM taken JOIN burned USING (id)
        `)
        const row = result[0]
        if (!row || !row.result) return undefined
        const payload = row.result as { docType: string, validUntil: number }
        return { responseCode: code, browserSessionId: String(row.session_id), createdAt: new Date(String(row.created_at)).getTime(), expiresAt: new Date(String(row.expires_at)).getTime(), presentation: { ...payload, claims: [] } }
      }
    }),
    replayGuard: {
      async consume(id, expiresAt) {
        const inserted = await db.insert(verificationReplay).values({ id, expiresAt: new Date(expiresAt) }).onConflictDoNothing().returning()
        return inserted.length === 1
      }
    } satisfies ReplayGuard
  }
}
