import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { pdsClient } from './client.ts'

// Runs INSIDE a --network none container. Only PLC delivery/document resolution
// is substituted. Account creation, repositories, credentials and XRPC are the
// actual pinned upstream PDS; there is no route to the public PLC directory.
const operations = new Map()
const plc = createServer(async (req, res) => {
  const did = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(1))
  if (req.method === 'POST') {
    let body = ''
    for await (const chunk of req) body += chunk
    operations.set(did, JSON.parse(body))
    res.writeHead(200).end('{}')
    return
  }
  const operation = operations.get(did)
  if (!operation) return res.writeHead(404).end('{}')
  const doc = { '@context': ['https://www.w3.org/ns/did/v1'], id: did,
    alsoKnownAs: operation.alsoKnownAs,
    verificationMethod: Object.entries(operation.verificationMethods).map(([id, key]) => ({ id: `${did}#${id}`, type: 'Multikey', controller: did, publicKeyMultibase: key.slice('did:key:'.length) })),
    service: Object.entries(operation.services).map(([id, value]) => ({ id: `#${id}`, type: value.type, serviceEndpoint: value.endpoint })) }
  res.setHeader('content-type', 'application/json')
  res.end(JSON.stringify(doc))
})
await new Promise(resolve => plc.listen(2584, '127.0.0.1', resolve))
const password = randomBytes(24).toString('base64url')
const admin = randomBytes(32).toString('hex')
const pds = spawn('node', ['--enable-source-maps', 'index.ts'], { cwd: '/app', stdio: 'ignore', env: { ...process.env,
  PDS_HOSTNAME: 'localhost', PDS_PORT: '3000', PDS_DEV_MODE: 'true', PDS_SERVICE_HANDLE_DOMAINS: '.idun.test',
  PDS_DATA_DIRECTORY: '/pds', PDS_ACTOR_STORE_DIRECTORY: '/pds/actors', PDS_BLOBSTORE_DISK_LOCATION: '/pds/blocks', PDS_BLOBSTORE_DISK_TMP_LOCATION: '/pds/tmp',
  PDS_DID_PLC_URL: 'http://127.0.0.1:2584', PDS_CRAWLERS: '', PDS_INVITE_REQUIRED: 'true',
  PDS_JWT_SECRET: randomBytes(32).toString('hex'), PDS_DPOP_SECRET: randomBytes(32).toString('hex'), PDS_ADMIN_PASSWORD: admin,
  PDS_PLC_ROTATION_KEY_K256_PRIVATE_KEY_HEX: randomBytes(32).toString('hex'), LOG_ENABLED: 'false' } })
const origin = 'http://localhost:3000'
const deleted = []
const transport = async (input, init) => {
  if (String(input).endsWith('deleteSession')) deleted.push(new Headers(init.headers).get('authorization'))
  const response = await fetch(input, init)
  if (!response.ok) {
    const data = await response.clone().json()
    console.error(JSON.stringify({ route: new URL(input).pathname, status: response.status, error: data.error,
      ...(data.error === 'HandleNotAvailable' ? { message: data.message } : {}) }))
  }
  return response
}
const client = pdsClient({ origin, domains: ['idun.test'] }, transport)
async function rpc(method, body, authorization, verb) {
  const response = await fetch(`${origin}/xrpc/${method}`, { method: verb ?? (body === undefined ? 'GET' : 'POST'), signal: AbortSignal.timeout(10000),
    headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(authorization ? { authorization } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
  return { status: response.status, data: await response.json() }
}
try {
  let ready = false
  for (let attempt = 0; attempt < 120; attempt++) {
    try { if ((await fetch(`${origin}/xrpc/_health`)).ok) { ready = true
      break } } catch {}
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  assert.ok(ready, 'Pinned PDS must start')
  const description = (await rpc('com.atproto.server.describeServer')).data
  assert.equal(description.inviteCodeRequired, true)
  assert.ok(description.availableUserDomains.includes('.idun.test'))
  const created = []
  for (const handle of [0, 1].map(() => `iduncheck${randomBytes(4).toString('hex')}.idun.test`)) {
    const invite = await rpc('com.atproto.server.createInviteCode', { useCount: 1 }, `Basic ${Buffer.from(`admin:${admin}`).toString('base64')}`)
    assert.equal(invite.status, 200)
    const account = await client.create({ handle, email: `${handle}@example.test`, password, inviteCode: invite.data.code })
    assert.equal(account.handle, handle)
    assert.match(account.did, /^did:plc:[a-z2-7]{24}$/)
    assert.deepEqual(Object.keys(account).sort(), ['did', 'handle', 'pds'])
    created.push(account)
  }
  assert.notEqual(created[0].did, created[1].did)
  assert.notEqual(operations.get(created[0].did).verificationMethods.atproto, operations.get(created[1].did).verificationMethods.atproto)
  for (const account of created) {
    const repo = await fetch(`${origin}/xrpc/com.atproto.sync.getRepo?did=${encodeURIComponent(account.did)}`)
    assert.equal(repo.status, 200)
    assert.ok((await repo.arrayBuffer()).byteLength > 0)
    const proof = await client.connect({ identifier: account.did, password })
    assert.equal(proof.did, account.did)
  }
  assert.equal(deleted.length, 4)
  for (const authorization of deleted) {
    const response = await rpc('com.atproto.server.refreshSession', undefined, authorization, 'POST')
    assert.ok([400, 401].includes(response.status))
    assert.match(response.data.error, /^(InvalidToken|ExpiredToken|AuthenticationRequired)$/)
  }
  console.log(JSON.stringify({ passed: true, upstream: 'PDS 0.6.0 / image 0.4.600 pinned by digest', newAccounts: 2, distinctDidsAndRepositoryKeys: true,
    repositoriesReadable: true, temporarySessionsRevoked: true, network: 'none', plc: 'local document/delivery fixture', publicIdentityWrites: false }))
} catch (error) {
  console.error(JSON.stringify({ passed: false, error: error.name, message: error.message }))
  process.exitCode = 1
} finally {
  pds.kill('SIGTERM')
  await new Promise(resolve => { if (pds.exitCode !== null) resolve()
    else { pds.once('exit', resolve)
      setTimeout(() => pds.kill('SIGKILL'), 5000).unref() } })
  await new Promise(resolve => plc.close(resolve))
}
