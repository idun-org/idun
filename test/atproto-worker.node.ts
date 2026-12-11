import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { exportJWK, generateKeyPair } from 'jose'
import { executeOAuth, hashState, type ClientKeys } from '../src/lib/server/atproto/worker-core.ts'
import { createSdkFetch, checkJsonBudget, SdkResponseLimitError } from '../src/lib/server/atproto/transport.ts'
import type { BeginResult, ProofIdentity, WorkerRequest } from '../src/lib/server/atproto/protocol.ts'

const did = 'did:plc:z72i7hdynmk6r22z27h6tvur'
const issuer = 'https://bsky.social'
const base = { origin: 'https://idun.test', keyFile: 'fixture-only', binding: 'private-fixture-binding' }
const pair = await generateKeyPair('ES256', { extractable: true })
const keys: ClientKeys = { signingKey: { ...await exportJWK(pair.privateKey), kid: 'fixture-client', alg: 'ES256' }, stateSecret: 'a'.repeat(64) }
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })
const metadata = {
  issuer, authorization_endpoint: `${issuer}/oauth/authorize`, token_endpoint: `${issuer}/oauth/token`,
  pushed_authorization_request_endpoint: `${issuer}/oauth/par`, revocation_endpoint: `${issuer}/oauth/revoke`,
  response_types_supported: ['code'], grant_types_supported: ['authorization_code', 'refresh_token'],
  code_challenge_methods_supported: ['S256'], token_endpoint_auth_methods_supported: ['private_key_jwt'],
  token_endpoint_auth_signing_alg_values_supported: ['ES256'], dpop_signing_alg_values_supported: ['ES256'],
  client_id_metadata_document_supported: true, require_pushed_authorization_requests: true,
  authorization_response_iss_parameter_supported: true
}
function fixture(tokenDid = did, excessive = false) {
  let par: URLSearchParams
  let revocations = 0
  let exchanges = 0
  let nonceRetries = 0
  const fetch = Object.assign(async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input instanceof Request ? input : new Request(input, init)
    const url = new URL(request.url)
    if (url.pathname === '/.well-known/atproto-did') return new Response(did, { headers: { 'content-type': 'text/plain' } })
    if (url.hostname === 'plc.directory') return json({
      '@context': ['https://www.w3.org/ns/did/v1'], id: decodeURIComponent(url.pathname.slice(1)), alsoKnownAs: ['at://bsky.app'], verificationMethod: [],
      service: [{ id: '#atproto_pds', type: 'AtprotoPersonalDataServer', serviceEndpoint: issuer }]
    })
    if (url.pathname === '/.well-known/oauth-protected-resource') return json({ resource: issuer, authorization_servers: [issuer] })
    if (url.pathname === '/.well-known/oauth-authorization-server') return json(excessive ? { ...metadata, claims_supported: Array(100_000).fill(0) } : metadata)
    const body = new URLSearchParams(await request.text())
    if (url.pathname === '/oauth/par') {
      const proof = JSON.parse(Buffer.from(request.headers.get('dpop')!.split('.')[1]!, 'base64url').toString())
      if (!proof.nonce) {
        nonceRetries++
        return new Response(JSON.stringify({ error: 'use_dpop_nonce' }), { status: 400, headers: { 'content-type': 'application/json', 'dpop-nonce': 'fixture-nonce' } })
      }
      assert.equal(proof.nonce, 'fixture-nonce')
      assert.ok(body.get('client_assertion'))
      assert.equal(body.get('scope'), 'atproto')
      assert.equal(body.get('code_challenge_method'), 'S256')
      par = body
      return json({ request_uri: 'urn:ietf:params:oauth:request_uri:fixture', expires_in: 60 })
    }
    if (url.pathname === '/oauth/token') {
      exchanges++
      assert.equal(createHash('sha256').update(body.get('code_verifier')!).digest('base64url'), par!.get('code_challenge'))
      return json({ access_token: 'fixture-access-token', token_type: 'DPoP', sub: tokenDid, scope: 'atproto', expires_in: 300 })
    }
    if (url.pathname === '/oauth/revoke') {
      assert.equal(body.get('token'), 'fixture-access-token')
      revocations++
      return new Response(null, { status: 200 })
    }
    throw new Error('Unexpected fixture request')
  }, { preconnect() {} })
  return { fetch, params: () => new URLSearchParams({ state: par!.get('state')!, code: 'fixture-code', iss: issuer }).toString(), state: () => par!.get('state')!, counts: () => ({ revocations, exchanges, nonceRetries }) }
}

test('public metadata has only public keys and minimal proof scope', async () => {
  const result = await executeOAuth({ ...base, action: 'metadata' }, keys)
  assert.ok('metadata' in result)
  assert.equal(result.metadata.scope, 'atproto')
  assert.deepEqual(result.metadata.grant_types, ['authorization_code'])
  assert.equal(result.metadata.token_endpoint_auth_method, 'private_key_jwt')
  assert.ok(result.jwks.keys.length)
  assert.ok(result.jwks.keys.every(key => typeof key === 'object' && key && !('d' in key)))
  assert.ok(!JSON.stringify(result).includes(keys.stateSecret))
})

test('actual SDK preserves PKCE, client authentication, DPoP nonce, account binding and grant revocation', async () => {
  const f = fixture()
  const begin = await executeOAuth({ ...base, action: 'begin', identifier: did }, keys, f.fetch) as BeginResult
  assert.equal(begin.stateHash, hashState(f.state()))
  assert.ok(!begin.encryptedState.includes('verifier'))
  const result = await executeOAuth({ ...base, action: 'complete', params: f.params(), encryptedState: begin.encryptedState }, keys, f.fetch) as ProofIdentity
  assert.equal(result.did, did)
  assert.equal(result.handle, 'bsky.app')
  assert.equal(result.grantRevoked, true)
  assert.deepEqual(f.counts(), { exchanges: 1, revocations: 1, nonceRetries: 1 })
  assert.ok(!JSON.stringify(result).includes('fixture-access-token'))
})

test('encrypted state rejects tampering and another owner/session binding before token exchange', async () => {
  const f = fixture()
  const begin = await executeOAuth({ ...base, action: 'begin', identifier: did }, keys, f.fetch) as BeginResult
  const bytes = Buffer.from(begin.encryptedState, 'base64url')
  bytes[30] = bytes[30]! ^ 1
  const request: WorkerRequest = { ...base, action: 'complete', params: f.params(), encryptedState: begin.encryptedState }
  await assert.rejects(() => executeOAuth({ ...request, encryptedState: bytes.toString('base64url') }, keys, f.fetch))
  await assert.rejects(() => executeOAuth({ ...request, binding: 'another-private-session' }, keys, f.fetch))
  assert.equal(f.counts().exchanges, 0)
})

test('wrong authorization issuer and duplicate fields fail closed', async () => {
  const f = fixture()
  const begin = await executeOAuth({ ...base, action: 'begin', identifier: did }, keys, f.fetch) as BeginResult
  const params = new URLSearchParams(f.params())
  params.set('iss', 'https://plc.directory')
  await assert.rejects(() => executeOAuth({ ...base, action: 'complete', params: params.toString(), encryptedState: begin.encryptedState }, keys, f.fetch))
  await assert.rejects(() => executeOAuth({ ...base, action: 'complete', params: f.params() + '&code=second', encryptedState: begin.encryptedState }, keys, f.fetch))
  assert.equal(f.counts().exchanges, 0)
})

test('authorizing another DID cannot connect the requested identity', async () => {
  const f = fixture('did:plc:aaaaaaaaaaaaaaaaaaaaaaaa')
  const begin = await executeOAuth({ ...base, action: 'begin', identifier: did }, keys, f.fetch) as BeginResult
  await assert.rejects(() => executeOAuth({ ...base, action: 'complete', params: f.params(), encryptedState: begin.encryptedState }, keys, f.fetch))
})

test('expired state cannot be exchanged', async () => {
  const f = fixture()
  const begin = await executeOAuth({ ...base, action: 'begin', identifier: did }, keys, f.fetch) as BeginResult
  const original = Date.now
  Date.now = () => original() + 11 * 60_000
  try { await assert.rejects(() => executeOAuth({ ...base, action: 'complete', params: f.params(), encryptedState: begin.encryptedState }, keys, f.fetch)) }
  finally { Date.now = original }
  assert.equal(f.counts().exchanges, 0)
})

test('oversized metadata and encoded JWT arrays are bounded before SDK validation', async () => {
  const f = fixture(did, true)
  await assert.rejects(() => executeOAuth({ ...base, action: 'begin', identifier: did }, keys, f.fetch))
  const segment = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')
  assert.throws(() => checkJsonBudget({ token: `${segment({ alg: 'none' })}.${segment({ amr: Array(10_000).fill(0) })}` }), SdkResponseLimitError)
})

test('real official transport still rejects private addresses and insecure URLs', async () => {
  const fetch = createSdkFetch()
  await assert.rejects(() => fetch('https://127.0.0.1/', { redirect: 'error' }))
  await assert.rejects(() => fetch('http://pds.invalid/', { redirect: 'error' }))
})
