import { test, expect } from 'bun:test'
import { chmod, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { readConfig } from '../src/lib/server/config'

test('persistent private config preserves keys and honours explicit environment settings', async () => {
  const folder = await mkdtemp('/tmp/idun-config-')
  try {
    const path = `${folder}/private.json`
    const values = { BETTER_AUTH_SECRET: 'a'.repeat(64), IDUN_PAIRWISE_SECRET: 'b'.repeat(64), SMTP_URL: 'smtp://mail.example.test', MAIL_FROM: 'Idun <accounts@example.test>' }
    await writeFile(path, JSON.stringify(values), { mode: 0o600 })
    const env = { DATABASE_URL: 'postgres://example.test/idun', IDUN_RUNTIME_CONFIG_FILE: path }
    const first = readConfig(env)
    expect(first.configured).toBe(true)
    expect(first.secret).toBe(values.BETTER_AUTH_SECRET)
    expect(first.pairwiseSecret).toBe(values.IDUN_PAIRWISE_SECRET)
    expect(readConfig(env).pairwiseSecret).toBe(first.pairwiseSecret)
    expect(readConfig({ ...env, BETTER_AUTH_SECRET: 'c'.repeat(64) }).secret).toBe('c'.repeat(64))
    expect(first.smtpUrl).toBe(values.SMTP_URL)
    await chmod(path, 0o644)
    expect(() => readConfig(env)).toThrow('Private runtime configuration required')
    await chmod(path, 0o600)
    await symlink(path, `${folder}/link.json`)
    expect(() => readConfig({ ...env, IDUN_RUNTIME_CONFIG_FILE: `${folder}/link.json` })).toThrow('Private runtime configuration required')
    await writeFile(path, JSON.stringify({ ...values, DATABASE_URL: 'unexpected' }))
    expect(() => readConfig(env)).toThrow('Invalid private runtime configuration')
    await writeFile(path, 'sensitive-invalid-input')
    expect(() => readConfig(env)).toThrow('Invalid private runtime configuration')
    expect(readConfig({ ...env, IDUN_RUNTIME_CONFIG_FILE: `${folder}/missing.json` }).configured).toBe(false)
  } finally { await rm(folder, { recursive: true, force: true }) }
})
