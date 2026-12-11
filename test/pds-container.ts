import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { chmod, copyFile, mkdtemp, rm } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'

const exec = promisify(execFile)
const image = 'ghcr.io/bluesky-social/pds@sha256:56a265473c54e76aa69902f73a6ec6eb44d90b49a40526a725bcf69ec3e22f93'
const directory = await mkdtemp('/private/tmp/idun-pds-provision-')
const name = `idun-pds-provision-${randomUUID()}`
await chmod(directory, 0o700)
try {
  await copyFile(new URL('../src/lib/server/pds/client.ts', import.meta.url), join(directory, 'client.ts'))
  await copyFile(new URL('helpers/pds-container.mjs', import.meta.url), join(directory, 'run.mjs'))
  const result = await exec('docker', ['run', '--rm', '--name', name, '--network', 'none', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
    '--tmpfs', '/pds:rw,nosuid,nodev,size=256m', '--mount', `type=bind,source=${directory},target=/fixture,readonly`, '--entrypoint', 'node', image, '/fixture/run.mjs'], { timeout: 90000, maxBuffer: 32768 })
  process.stdout.write(result.stdout)
} finally {
  await exec('docker', ['rm', '-f', name]).catch(() => {})
  await rm(directory, { recursive: true, force: true })
}
