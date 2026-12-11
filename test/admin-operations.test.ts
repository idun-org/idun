import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { chmod, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readConfig } from '../src/lib/server/config'
import { operationsStatus } from '../src/lib/server/admin/operations'

describe('Bounded private PDS monitoring feed', () => {
  let folder = ''
  let key = ''
  const password = 'Synthetic-status-password-' + 'x'.repeat(32)
  const snapshot = () => ({ version: 1, generatedAt: new Date().toISOString(), healthy: true, checksPassed: true, backup: { createdAt: new Date().toISOString(), verifiedAt: new Date().toISOString() }, storage: { bucket: 'pds-storage', region: 'fsn1', bytes: 45330, objects: 2, checkedAt: new Date().toISOString() }, disk: { usedPercent: 8.5 }, tls: { expiresAt: new Date(Date.now() + 60 * 86400000).toISOString() }, alertsConfigured: true })
  const config = () => readConfig({ IDUN_PDS_STATUS_TOKEN_FILE: key })
  const transport = (value: unknown) => Object.assign(async (_url: unknown, init?: RequestInit) => {
    expect(init?.redirect).toBe('error')
    expect(init?.cache).toBe('no-store')
    expect(new Headers(init?.headers).get('authorization')).toBe('Basic ' + Buffer.from('idun:' + password).toString('base64'))
    return Response.json(value)
  }, { preconnect: () => {} }) as typeof fetch
  beforeAll(async () => {
    folder = await mkdtemp(join(tmpdir(), 'idun-admin-status-'))
    key = join(folder, 'password')
    await writeFile(key, password, { mode: 0o600 })
  })
  afterAll(async () => { await rm(folder, { recursive: true, force: true }) })
  test('healthy fresh data is allowlisted and secrets never leave the server', async () => {
    const result = await operationsStatus(config(), transport({ ...snapshot(), secret: password, ownerMappings: ['private'] }))
    expect(result.state).toBe('ok')
    expect(JSON.stringify(result)).not.toContain(password)
    expect(JSON.stringify(result)).not.toContain('ownerMappings')
  })
  test('stale measurements cannot report current health', async () => {
    const result = await operationsStatus(config(), transport({ ...snapshot(), generatedAt: new Date(Date.now() - 20 * 60000).toISOString() }))
    expect(result.state).toBe('stale')
  })
  test('backup age, TLS expiry and storage thresholds need attention', async () => {
    expect((await operationsStatus(config(), transport({ ...snapshot(), checksPassed: false }))).state).toBe('attention')
    const old = snapshot()
    old.backup.verifiedAt = new Date(Date.now() - 27 * 3600000).toISOString()
    expect((await operationsStatus(config(), transport(old))).state).toBe('attention')
    const tls = snapshot()
    tls.tls.expiresAt = new Date(Date.now() + 86400000).toISOString()
    expect((await operationsStatus(config(), transport(tls))).state).toBe('attention')
    const big = snapshot()
    big.storage.bytes = 800000000000
    expect((await operationsStatus(config(), transport(big))).state).toBe('attention')
  })
  test('oversized, malformed and future-dated responses fail closed', async () => {
    expect((await operationsStatus(config(), transport({ ...snapshot(), extra: 'x'.repeat(20000) }))).state).toBe('unavailable')
    expect((await operationsStatus(config(), transport({ ...snapshot(), storage: {} }))).state).toBe('unavailable')
    expect((await operationsStatus(config(), transport({ ...snapshot(), generatedAt: new Date(Date.now() + 3600000).toISOString() }))).state).toBe('unavailable')
  })
  test('world-readable credentials and arbitrary monitoring endpoints are rejected', async () => {
    await chmod(key, 0o644)
    try { expect((await operationsStatus(config(), transport(snapshot()))).state).toBe('unavailable') }
    finally { await chmod(key, 0o600) }
    expect(() => readConfig({ IDUN_PDS_STATUS_URL: 'https://other.example/.well-known/idun-operations' })).toThrow()
    expect(() => readConfig({ IDUN_PDS_STATUS_URL: 'https://pds.idun.org/.well-known/idun-operations?secret=x' })).toThrow()
  })
  test('a missing connection is explicitly unconfigured', async () => {
    expect((await operationsStatus(readConfig({}))).state).toBe('unconfigured')
  })
})
