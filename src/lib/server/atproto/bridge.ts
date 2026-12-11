import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import type { WorkerRequest, WorkerResult } from './protocol'

let activeWorkers = 0
export function runOAuthWorker(nodeBinary: string, request: WorkerRequest): Promise<WorkerResult> {
  if (activeWorkers >= 4) return Promise.reject(new Error('Account connection is busy. Please try again.'))
  activeWorkers++
  return new Promise<WorkerResult>((resolvePromise, reject) => {
    const child = spawn(nodeBinary, [resolve('scripts/atproto-worker.ts')], {
      env: { PATH: process.env.PATH, NODE_ENV: 'production' },
      stdio: ['pipe', 'ignore', 'ignore', 'pipe']
    })
    let output = ''
    const timeout = setTimeout(() => child.kill('SIGKILL'), 45_000)
    child.stdin!.on('error', () => {})
    child.stdin!.end(JSON.stringify(request))
    child.stdio[3]!.on('data', chunk => {
      output += chunk.toString()
      if (Buffer.byteLength(output) > 1024 * 1024) child.kill('SIGKILL')
    })
    child.once('error', () => { clearTimeout(timeout)
      reject(new Error('Account connection is temporarily unavailable')) })
    child.once('close', code => {
      clearTimeout(timeout)
      try {
        const reply = JSON.parse(output)
        if (code !== 0 || reply.ok !== true) throw new Error()
        resolvePromise(reply.result)
      } catch { reject(new Error('Account connection could not be verified')) }
    })
  }).finally(() => { activeWorkers-- })
}
