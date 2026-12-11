import { chmod, chown, lstat } from 'node:fs/promises'
import { readConfig } from '../src/lib/server/config'
import { runOAuthWorker } from '../src/lib/server/atproto/bridge'

// Risved uploads preserve files in the application volume. Restrict explicit
// private files before validating configuration or starting the new app.
for (const path of [process.env.IDUN_RUNTIME_CONFIG_FILE, process.env.IDUN_ATPROTO_KEY_FILE, process.env.IDUN_PDS_STATUS_TOKEN_FILE]) {
  if (!path) continue
  if (!path.startsWith('/app/data/')) throw new Error('Release secret files must be in the persistent application volume')
  const info = await lstat(path)
  if (!info.isFile()) throw new Error('Release secret file must be a regular file')
  await chmod(path, 0o600)
  if (process.getuid?.() === 0) await chown(path, 1000, 1000)
}
const config = readConfig(process.env)
if (!config.configured || !config.smtpUrl || !config.mailFrom || !config.origin.startsWith('https:')) throw new Error('Complete the persistent Idun runtime configuration before release')
if (config.atprotoEnabled) {
  if (!config.atprotoKeyFile) throw new Error('AT Protocol client key file is required')
  await runOAuthWorker(config.atprotoNodeBinary, { action: 'metadata', origin: config.origin, keyFile: config.atprotoKeyFile })
}
const migration = Bun.spawn(['bun', 'run', 'db:migrate'], { stdout: 'inherit', stderr: 'inherit' })
if (await migration.exited !== 0) throw new Error('Idun database migration failed')
console.info('Idun release configuration and migrations verified')
