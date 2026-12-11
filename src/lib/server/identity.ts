import { and, eq, gt, desc } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import * as schema from './db/schema'
import type { IdunConfig } from './config'

export function identityService(db: PostgresJsDatabase<typeof schema>, config: IdunConfig) {
  async function current(userId: string) {
    if (config.environment === 'production' && !config.productionVerificationEnabled) return null
    const [record] = await db.select().from(schema.identityVerification).where(and(
      eq(schema.identityVerification.userId, userId), eq(schema.identityVerification.status, 'verified'),
      eq(schema.identityVerification.environment, config.environment), gt(schema.identityVerification.expiresAt, new Date())
    )).orderBy(desc(schema.identityVerification.verifiedAt)).limit(1)
    return record ?? null
  }
  async function currentForPrincipal(principalId: string) {
    const [persona] = await db.select().from(schema.persona).where(eq(schema.persona.principalId, principalId)).limit(1)
    return current(persona?.ownerId ?? principalId)
  }
  return {
    current,
    currentForPrincipal,
    async claims(userId: string, scopes: readonly string[], allowed: boolean) {
      if (!config.releaseIdentityClaims || !allowed || !scopes.includes('idun:identity')) return {}
      const record = await currentForPrincipal(userId)
      return record ? {
        identity_verified: true, identity_provider: record.provider,
        identity_environment: record.environment
      } : { identity_verified: false, identity_environment: config.environment }
    }
  }
}
