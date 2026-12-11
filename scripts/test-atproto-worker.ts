import { spawn } from 'node:child_process'

// bunfig's run.bun remaps a bare `node` command to Bun. The SDK's protected
// dispatcher needs a real Node process, just as it does in the app worker.
const binary = process.env.IDUN_ATPROTO_NODE_BINARY || '/usr/local/bin/node'
const child = spawn(binary, ['--test', 'test/atproto-worker.node.ts'], { stdio: 'inherit' })
child.once('error', () => { console.error('Install Node 24+ or set IDUN_ATPROTO_NODE_BINARY to its absolute path')
  process.exitCode = 1 })
child.once('close', code => { process.exitCode = code ?? 1 })
