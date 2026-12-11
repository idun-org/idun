import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { randomUUID } from 'node:crypto'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq, inArray, or } from 'drizzle-orm'
import { createIdunAuth } from '../src/lib/server/auth-core'
import { readConfig } from '../src/lib/server/config'
import * as schema from '../src/lib/server/db/schema'
import { adminService } from '../src/lib/server/admin/service'
import { grantAdministrator } from '../src/lib/server/admin/bootstrap'
import { personaService } from '../src/lib/server/personas'

const databaseUrl = process.env.IDUN_TEST_DATABASE_URL
const suite = databaseUrl ? describe : describe.skip
suite('Explicit Idun administration against isolated PostgreSQL', () => {
  const connection = postgres(databaseUrl!, { max: 3, onnotice: () => {} })
  const db = drizzle(connection, { schema })
  const origin = 'http://localhost:4186'
  const config = readConfig({ IDUN_ORIGIN: origin, IDUN_ENVIRONMENT: 'test', DATABASE_URL: databaseUrl, BETTER_AUTH_SECRET: 'synthetic-admin-auth-secret-at-least-32-chars', IDUN_PAIRWISE_SECRET: 'synthetic-admin-pairwise-secret-at-least-32-chars' })
  const mail = new Map<string, string>()
  const auth = createIdunAuth(db, config, async (email, url) => { mail.set(email, url) })
  const service = adminService(db, auth, config, { pds: false, wallet: false })
  const prefix = 'admin-test-' + randomUUID()
  const password = 'Synthetic-admin-test-password-2026'
  const accounts: { id: string, email: string, cookie: string, sessionId: string }[] = []
  let principalId = ''
  const clientId = randomUUID()
  const cookie = (response: Response) => response.headers.getSetCookie().map(value => value.split(';')[0]).join('; ')
  const headers = (index = 0) => new Headers({ Cookie: accounts[index]!.cookie, Origin: origin })
  const actor = (index = 0) => ({ userId: accounts[index]!.id, sessionId: accounts[index]!.sessionId })
  async function signIn(index: number) {
    const response = await auth.api.signInEmail({ headers: new Headers({ Origin: origin }), body: { email: accounts[index]!.email, password }, asResponse: true })
    expect(response.status).toBe(200)
    accounts[index]!.cookie = cookie(response)
    const session = await auth.api.getSession({ headers: headers(index) })
    accounts[index]!.sessionId = session!.session.id
  }
  beforeAll(async () => {
    for (let index = 0; index < 3; index++) {
      const email = `${prefix}-${index}@idun.example`
      const response = await auth.api.signUpEmail({ body: { email, password, name: 'Synthetic account ' + index }, asResponse: true })
      expect(response.status).toBe(200)
      const result = await response.json() as { user: { id: string } }
      accounts.push({ id: result.user.id, email, cookie: '', sessionId: '' })
      if (index < 2) {
        const verified = await auth.handler(new Request(mail.get(email)!))
        accounts[index]!.cookie = cookie(verified)
        const session = await auth.api.getSession({ headers: headers(index) })
        accounts[index]!.sessionId = session!.session.id
      }
    }
    await grantAdministrator(db, accounts[0]!.email)
  })
  afterAll(async () => {
    await db.update(schema.adminSetting).set({ enabled: true }).where(eq(schema.adminSetting.key, 'registration'))
    const ids = accounts.map(account => account.id)
    await db.delete(schema.adminAudit).where(or(inArray(schema.adminAudit.actorId, ids), inArray(schema.adminAudit.targetId, ids)))
    await db.delete(schema.oauthClient).where(eq(schema.oauthClient.clientId, clientId))
    if (principalId) await db.delete(schema.user).where(eq(schema.user.id, principalId))
    if (ids.length) await db.delete(schema.user).where(inArray(schema.user.id, ids))
    await connection.end()
  })
  test('signup cannot select administrator role; grants require a verified private owner', async () => {
    expect((await db.select().from(schema.user).where(eq(schema.user.id, accounts[1]!.id)))[0]!.role).toBe('user')
    const injected = { email: 'injected-' + prefix + '@idun.example', password, name: 'Role injection', role: 'admin' }
    await expect(auth.api.signUpEmail({ body: injected })).rejects.toThrow()
    await expect(grantAdministrator(db, accounts[2]!.email)).rejects.toThrow()
    await service.authorize(actor())
    await expect(service.authorize(actor(1))).rejects.toThrow('forbidden')
    await expect(service.authorize({ userId: accounts[0]!.id, sessionId: accounts[1]!.sessionId })).rejects.toThrow('forbidden')
    await db.update(schema.user).set({ emailVerified: false }).where(eq(schema.user.id, accounts[0]!.id))
    await expect(service.authorize(actor())).rejects.toThrow('forbidden')
    await db.update(schema.user).set({ emailVerified: true }).where(eq(schema.user.id, accounts[0]!.id))
  })
  test('raw admin HTTP endpoints and impersonation/password/role APIs are unavailable', async () => {
    for (const path of ['list-users', 'list-user-sessions', 'impersonate-user', 'set-role', 'set-user-password', 'remove-user']) {
      const response = await auth.handler(new Request(`${origin}/api/auth/admin/${path}`, { method: path === 'list-users' ? 'GET' : 'POST', headers: new Headers({ ...Object.fromEntries(headers()), 'Content-Type': 'application/json' }), ...(path === 'list-users' ? {} : { body: JSON.stringify({ userId: accounts[1]!.id, role: 'admin', newPassword: 'Invalid-password-attempt-2026' }) }) }))
      expect(response.status).toBe(404)
    }
    await expect(auth.api.impersonateUser({ headers: headers(), body: { userId: accounts[1]!.id } })).rejects.toThrow()
    await expect(auth.api.banUser({ headers: headers(1), body: { userId: accounts[0]!.id } })).rejects.toThrow()
  })
  test('inventory excludes persona principals and never serializes session tokens', async () => {
    const persona = await personaService(db).create(accounts[1]!.id, 'Private persona must stay private')
    principalId = persona.principalId
    const result = await service.users(actor(), prefix)
    expect(result.users.map(user => user.id).sort()).toEqual(accounts.map(user => user.id).sort())
    const all = await service.users(actor())
    expect(all.users.some(user => user.id === principalId)).toBe(false)
    const detail = await service.detail(actor(), accounts[1]!.id)
    expect(Object.keys(detail.sessions[0]!).sort()).toEqual(['createdAt', 'expiresAt', 'id'])
    expect(JSON.stringify(detail)).not.toContain(principalId)
    await expect(service.detail(actor(), principalId)).rejects.toThrow('invalid')
    const principal = (await db.select().from(schema.user).where(eq(schema.user.id, principalId)))[0]!
    await expect(grantAdministrator(db, principal.email)).rejects.toThrow()
  })
  test('account suspension revokes owner/persona access and stored OAuth grants, with an audit record', async () => {
    const sessionId = randomUUID()
    await db.insert(schema.session).values({ id: sessionId, token: randomUUID(), userId: principalId, createdAt: new Date(), updatedAt: new Date(), expiresAt: new Date(Date.now() + 3600000) })
    await db.insert(schema.oauthClient).values({ id: clientId, clientId, redirectUris: ['https://synthetic.idun.example/callback'] })
    await db.insert(schema.oauthAccessToken).values({ id: randomUUID(), token: randomUUID(), clientId, userId: principalId, sessionId, scopes: ['openid'], createdAt: new Date(), expiresAt: new Date(Date.now() + 3600000) })
    await service.change(actor(), headers(), accounts[1]!.id, 'suspend')
    expect(await auth.api.getSession({ headers: headers(1) })).toBeNull()
    expect((await db.select().from(schema.user).where(eq(schema.user.id, principalId)))[0]!.banned).toBe(true)
    expect(await db.select().from(schema.session).where(eq(schema.session.userId, principalId))).toHaveLength(0)
    expect(await db.select().from(schema.oauthAccessToken).where(eq(schema.oauthAccessToken.userId, principalId))).toHaveLength(0)
    await expect(auth.api.signInEmail({ body: { email: accounts[1]!.email, password } })).rejects.toThrow()
    const events = await db.select().from(schema.adminAudit).where(eq(schema.adminAudit.targetId, accounts[1]!.id))
    expect(events.some(event => event.action === 'account.suspend' && event.status === 'applied')).toBe(true)
    await service.change(actor(), headers(), accounts[1]!.id, 'resume')
    await signIn(1)
    expect((await db.select().from(schema.user).where(eq(schema.user.id, principalId)))[0]!.banned).toBe(false)
  })
  test('session revocation is bound to the target account and cannot lock out administrators', async () => {
    await expect(service.change(actor(), headers(), accounts[0]!.id, 'suspend')).rejects.toThrow('protected')
    await expect(service.change(actor(), headers(), accounts[1]!.id, 'revoke-session', accounts[0]!.sessionId)).rejects.toThrow('invalid')
    const second = await auth.api.signInEmail({ headers: new Headers({ Origin: origin }), body: { email: accounts[1]!.email, password }, asResponse: true })
    const secondHeaders = new Headers({ Cookie: cookie(second), Origin: origin })
    const secondSession = await auth.api.getSession({ headers: secondHeaders })
    await service.change(actor(), headers(), accounts[1]!.id, 'revoke-session', accounts[1]!.sessionId)
    expect(await auth.api.getSession({ headers: headers(1) })).toBeNull()
    expect(await auth.api.getSession({ headers: secondHeaders })).not.toBeNull()
    await service.change(actor(), headers(), accounts[1]!.id, 'revoke-all')
    expect(await auth.api.getSession({ headers: secondHeaders })).toBeNull()
    expect(secondSession).not.toBeNull()
    expect(await auth.api.getSession({ headers: headers() })).not.toBeNull()
  })
  test('closing registration blocks password and magic-link creation while retaining existing access', async () => {
    const lateEmail = 'late-' + prefix + '@idun.example'
    await auth.api.signInMagicLink({ headers: new Headers({ Origin: origin }), body: { email: lateEmail, callbackURL: origin + '/account' } })
    const lateLink = mail.get(lateEmail)!
    await service.setRegistration(actor(), false)
    try {
      await expect(auth.api.signUpEmail({ body: { email: 'new-' + prefix + '@idun.example', password, name: 'Closed registration' } })).rejects.toThrow('New Idun accounts')
      expect(await auth.api.signInMagicLink({ headers: new Headers({ Origin: origin }), body: { email: 'new-' + prefix + '@idun.example' } })).toEqual({ status: true })
      expect(mail.has('new-' + prefix + '@idun.example')).toBe(false)
      await auth.handler(new Request(lateLink))
      expect(await db.select().from(schema.user).where(eq(schema.user.email, lateEmail))).toHaveLength(0)
      await signIn(1)
      expect((await service.settings(actor())).registrationOpen).toBe(false)
    } finally { await service.setRegistration(actor(), true) }
  })
  test('an expired or impersonated administrator session is denied immediately', async () => {
    await db.update(schema.session).set({ impersonatedBy: 'synthetic-admin' }).where(eq(schema.session.id, accounts[0]!.sessionId))
    await expect(service.overview(actor())).rejects.toThrow('forbidden')
    await db.update(schema.session).set({ impersonatedBy: null, expiresAt: new Date(Date.now() - 1000) }).where(eq(schema.session.id, accounts[0]!.sessionId))
    await expect(service.authorize(actor())).rejects.toThrow('forbidden')
    await db.update(schema.session).set({ expiresAt: new Date(Date.now() + 3600000) }).where(eq(schema.session.id, accounts[0]!.sessionId))
  })
})
