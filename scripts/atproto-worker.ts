import { readFile, stat } from 'node:fs/promises'
import { writeSync } from 'node:fs'
import { executeOAuth, type ClientKeys } from '../src/lib/server/atproto/worker-core.ts'
import type { WorkerRequest } from '../src/lib/server/atproto/protocol.ts'

// Private IPC uses descriptor 3. Neither credentials nor callback codes are logs.
try {
  let input = ''
  for await (const chunk of process.stdin) {
    input += chunk.toString()
    if (Buffer.byteLength(input) > 1024 * 1024) throw new Error('Request too large')
  }
  const request: WorkerRequest = JSON.parse(input)
  const info = await stat(request.keyFile)
  if (!info.isFile() || (info.mode & 0o077) !== 0 || info.size > 64 * 1024) throw new Error('Private key file required')
  const keys: ClientKeys = JSON.parse(await readFile(request.keyFile, 'utf8'))
  writeSync(3, JSON.stringify({ ok: true, result: await executeOAuth(request, keys) }))
} catch {
  writeSync(3, JSON.stringify({ ok: false }))
  process.exitCode = 1
}
