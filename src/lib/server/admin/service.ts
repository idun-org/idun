import { and, count, desc, eq, gt, ilike, inArray, or } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import type { IdunAuth } from '../auth-core'
import type { IdunConfig } from '../config'
import * as schema from '../db/schema'
import { AdminError, adminRole, authorizeAdmin, ownerAccount, type AdminActor } from './access'
import { registrationOpen } from './registration'
import { operationsStatus } from './operations'

const fields = { id: schema.user.id, name: schema.user.name, email: schema.user.email, emailVerified: schema.user.emailVerified, role: schema.user.role, banned: schema.user.banned, banExpires: schema.user.banExpires, createdAt: schema.user.createdAt }
export function adminService(db: PostgresJsDatabase<typeof schema>, auth: IdunAuth, config: IdunConfig, capabilities: { pds: boolean, wallet: boolean }) {
  const authorize = (actor: AdminActor) => authorizeAdmin(db, actor)
  async function target(id: string) {
    if (!id || id.length > 128) throw new AdminError('invalid')
    const [user] = await db.select(fields).from(schema.user).where(and(eq(schema.user.id, id), ownerAccount(db))).limit(1)
    if (!user) throw new AdminError('invalid')
    return user
  }
  async function audit(actor: AdminActor, targetId: string | null, action: string, work: () => Promise<void>) {
    const id = crypto.randomUUID()
    await db.insert(schema.adminAudit).values({ id, actorId: actor.userId, targetId, action, status: 'started', source: 'dashboard', createdAt: new Date() })
    try {
      await work()
      await db.update(schema.adminAudit).set({ status: 'applied', completedAt: new Date() }).where(eq(schema.adminAudit.id, id))
    } catch (issue) {
      await db.update(schema.adminAudit).set({ status: 'failed', completedAt: new Date() }).where(eq(schema.adminAudit.id, id)).catch(() => {})
      throw issue
    }
  }
  return {
    authorize,
    async overview(actor: AdminActor) {
      await authorize(actor)
      const [owners, active, applications, hosted, uncertain, audit, operations] = await Promise.all([
        db.select({ count: count() }).from(schema.user).where(ownerAccount(db)),
        db.select({ count: count() }).from(schema.session).innerJoin(schema.user, eq(schema.session.userId, schema.user.id)).where(and(ownerAccount(db), gt(schema.session.expiresAt, new Date()))),
        db.select({ count: count() }).from(schema.oauthClient),
        db.select({ count: count() }).from(schema.hostedIdentity),
        db.select({ count: count() }).from(schema.pdsOperation).where(eq(schema.pdsOperation.status, 'uncertain')),
        db.select({ id: schema.adminAudit.id, action: schema.adminAudit.action, status: schema.adminAudit.status, createdAt: schema.adminAudit.createdAt }).from(schema.adminAudit).orderBy(desc(schema.adminAudit.createdAt)).limit(12),
        operationsStatus(config)
      ])
      return { accounts: owners[0]!.count, activeSessions: active[0]!.count, applications: applications[0]!.count, socialIdentities: hosted[0]!.count, uncertainOperations: uncertain[0]!.count, audit, operations, checkedAt: new Date().toISOString() }
    },
    async users(actor: AdminActor, search = '', offset = 0) {
      await authorize(actor)
      search = search.trim().slice(0, 100)
      offset = Number.isSafeInteger(offset) ? Math.min(100000, Math.max(0, offset)) : 0
      const pattern = '%' + search.replace(/[\\%_]/g, '\\$&') + '%'
      const where = and(ownerAccount(db), search ? or(ilike(schema.user.email, pattern), ilike(schema.user.name, pattern)) : undefined)
      const [users, total] = await Promise.all([db.select(fields).from(schema.user).where(where).orderBy(desc(schema.user.createdAt), schema.user.id).limit(25).offset(offset), db.select({ count: count() }).from(schema.user).where(where)])
      return { users, total: total[0]!.count, search, offset, limit: 25 }
    },
    async detail(actor: AdminActor, id: string) {
      await authorize(actor)
      const user = await target(id)
      const sessions = await db.select({ id: schema.session.id, createdAt: schema.session.createdAt, expiresAt: schema.session.expiresAt }).from(schema.session)
        .where(and(eq(schema.session.userId, id), gt(schema.session.expiresAt, new Date()))).orderBy(desc(schema.session.createdAt)).limit(50)
      return { account: user, sessions, protectedAccount: adminRole(user.role) }
    },
    async change(actor: AdminActor, headers: Headers, id: string, action: 'suspend' | 'resume' | 'revoke-all' | 'revoke-session', sessionId = '') {
      await authorize(actor)
      const user = await target(id)
      if (adminRole(user.role) || id === actor.userId) throw new AdminError('protected')
      const session = action === 'revoke-session' ? (await db.select({ token: schema.session.token, id: schema.session.id }).from(schema.session).where(and(eq(schema.session.id, sessionId), eq(schema.session.userId, id))).limit(1))[0] : null
      if (action === 'revoke-session' && !session) throw new AdminError('invalid')
      const safeHeaders = new Headers({ Cookie: headers.get('cookie') ?? '', Origin: config.origin })
      await audit(actor, id, `account.${action}`, async () => {
        if (action === 'suspend') await auth.api.banUser({ headers: safeHeaders, body: { userId: id, banReason: 'Suspended by an Idun administrator' } })
        if (action === 'resume') await auth.api.unbanUser({ headers: safeHeaders, body: { userId: id } })
        if (action === 'revoke-all') await auth.api.revokeUserSessions({ headers: safeHeaders, body: { userId: id } })
        if (action === 'revoke-session' && session) {
          await db.transaction(async tx => {
            await tx.delete(schema.oauthAccessToken).where(eq(schema.oauthAccessToken.sessionId, session.id))
            await tx.delete(schema.oauthRefreshToken).where(eq(schema.oauthRefreshToken.sessionId, session.id))
          })
          await auth.api.revokeUserSession({ headers: safeHeaders, body: { sessionToken: session.token } })
          return
        }
        // Propagate account controls internally without exposing the private
        // owner/persona mapping in any dashboard response or audit record.
        const principals = await db.select({ id: schema.persona.principalId }).from(schema.persona).where(eq(schema.persona.ownerId, id))
        const ids = [id, ...principals.map(principal => principal.id)]
        await db.transaction(async tx => {
          if (principals.length && ['suspend', 'resume'].includes(action)) await tx.update(schema.user).set({ banned: action === 'suspend', banReason: action === 'suspend' ? 'Account suspended' : null, banExpires: null, updatedAt: new Date() }).where(inArray(schema.user.id, principals.map(principal => principal.id)))
          if (action !== 'resume') {
            await tx.delete(schema.oauthAccessToken).where(inArray(schema.oauthAccessToken.userId, ids))
            await tx.delete(schema.oauthRefreshToken).where(inArray(schema.oauthRefreshToken.userId, ids))
            await tx.delete(schema.session).where(inArray(schema.session.userId, ids))
          }
        })
      })
    },
    async applications(actor: AdminActor) {
      await authorize(actor)
      return db.select({ id: schema.oauthClient.id, name: schema.oauthClient.name, clientId: schema.oauthClient.clientId, disabled: schema.oauthClient.disabled, redirectUris: schema.oauthClient.redirectUris, subjectType: schema.oauthClient.subjectType, requirePKCE: schema.oauthClient.requirePKCE, skipConsent: schema.oauthClient.skipConsent }).from(schema.oauthClient).orderBy(schema.oauthClient.name).limit(100)
    },
    async settings(actor: AdminActor) {
      await authorize(actor)
      return { registrationOpen: await registrationOpen(db), environment: config.environment, origin: config.origin, emailConfigured: !!(config.smtpUrl && config.mailFrom), walletConfigured: capabilities.wallet, productionVerificationEnabled: config.productionVerificationEnabled, identityClaimsEnabled: config.releaseIdentityClaims, pdsEnabled: capabilities.pds, atprotoEnabled: config.atprotoEnabled, operationsConfigured: !!config.operationsTokenFile }
    },
    async setRegistration(actor: AdminActor, enabled: boolean) {
      await authorize(actor)
      await db.transaction(async tx => {
        await tx.insert(schema.adminSetting).values({ key: 'registration', enabled, updatedBy: actor.userId, updatedAt: new Date() }).onConflictDoUpdate({ target: schema.adminSetting.key, set: { enabled, updatedBy: actor.userId, updatedAt: new Date() } })
        await tx.insert(schema.adminAudit).values({ id: crypto.randomUUID(), actorId: actor.userId, targetId: null, action: enabled ? 'registration.opened' : 'registration.closed', status: 'applied', source: 'dashboard', createdAt: new Date(), completedAt: new Date() })
      })
    }
  }
}
