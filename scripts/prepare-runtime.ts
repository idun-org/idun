import { createHash } from 'node:crypto'
import { chmod, copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

// Risved's generated Bun runtime needs a real Node process for the official
// OAuth SDK. Copy only the pinned, checksum-verified upstream executable/licence.
const version = '24.22.0'
const checksums: Record<string, string> = {
  x64: '28ea0a438de9a13bd7891fd758eee6c7819ee8af5442dfd8d45bd65e56d4228c',
  arm64: 'b7e7991d5407815adfa74a2a9cd4db683552c8ce32ff4a295c22e972849c3f5d'
}
if (process.platform !== 'linux' || !checksums[process.arch]) throw new Error('Deploy builds require Linux x64 or arm64')
const base = `node-v${version}-linux-${process.arch}`
const response = await fetch(`https://nodejs.org/dist/v${version}/${base}.tar.gz`, { redirect: 'error', signal: AbortSignal.timeout(60000) })
if (!response.ok || Number(response.headers.get('content-length')) > 100 * 1024 * 1024) throw new Error('Could not download pinned Node runtime')
const bytes = Buffer.from(await response.arrayBuffer())
if (bytes.length > 100 * 1024 * 1024 || createHash('sha256').update(bytes).digest('hex') !== checksums[process.arch]) throw new Error('Node runtime checksum mismatch')
const temp = await mkdtemp('/tmp/idun-node-')
try {
  const archive = join(temp, 'node.tar.gz')
  await writeFile(archive, bytes)
  const extract = Bun.spawn(['tar', '-xzf', archive, '-C', temp, `${base}/bin/node`, `${base}/LICENSE`], { stdout: 'ignore', stderr: 'pipe' })
  if (await extract.exited !== 0) throw new Error('Could not extract pinned Node runtime')
  await mkdir(resolve('build'), { recursive: true })
  await copyFile(join(temp, base, 'bin/node'), resolve('build/idun-node'))
  await chmod(resolve('build/idun-node'), 0o755)
  await copyFile(join(temp, base, 'LICENSE'), resolve('build/idun-node.LICENSE'))
  console.info(`Prepared pinned Node ${version} for ${process.arch}`)
} finally { await rm(temp, { recursive: true, force: true }) }
