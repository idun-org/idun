import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import { NodeOAuthClient, buildAtprotoLoopbackClientMetadata, type NodeSavedSession, type NodeSavedState } from '@atproto/oauth-client-node'
import { AtprotoHandleResolverNode } from '@atproto-labs/handle-resolver-node'
import { JoseKey } from '@atproto/jwk-jose'
import { createSdkFetch } from './transport.ts'
import { accountIdentifier, type WorkerRequest, type WorkerResult } from './protocol.ts'

export type ClientKeys = { signingKey: Record<string, unknown>, stateSecret: string }
type SavedProof = { states: [string, NodeSavedState][], expectedDid: string, binding: string, expiresAt: number }
export const hashState = (value: string) => createHash('sha256').update(value).digest('hex')

function seal(value: SavedProof, secret: string, binding: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(secret, 'hex'), iv)
  cipher.setAAD(Buffer.from(binding))
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url')
}

function unseal(value: string, secret: string, binding: string): SavedProof {
  if (value.length > 512 * 1024) throw new Error('Invalid state')
  const bytes = Buffer.from(value, 'base64url')
  const cipher = createDecipheriv('aes-256-gcm', Buffer.from(secret, 'hex'), bytes.subarray(0, 12))
  cipher.setAAD(Buffer.from(binding))
  cipher.setAuthTag(bytes.subarray(12, 28))
  const proof: SavedProof = JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString())
  if (proof.binding !== binding || proof.expiresAt <= Date.now()) throw new Error('Expired or mismatched state')
  return proof
}

export async function executeOAuth(request: WorkerRequest, keys: ClientKeys, transport?: typeof globalThis.fetch): Promise<WorkerResult> {
  if (!/^[a-f0-9]{64}$/.test(keys.stateSecret)) throw new Error('Invalid state secret')
  const origin = new URL(request.origin)
  if (origin.origin !== request.origin || (origin.protocol !== 'https:' && !['127.0.0.1', 'localhost'].includes(origin.hostname))) throw new Error('Invalid client origin')
  const redirect = `${origin.origin}/account/social/callback`
  const states = new Map<string, NodeSavedState>()
  const sessions = new Map<string, NodeSavedSession>()
  const fetch = createSdkFetch(transport)
  const key = await JoseKey.fromJWK(keys.signingKey)
  const client = new NodeOAuthClient({
    fetch,
    // Exactly one proof flow and no refreshable session survives this process.
    requestLock: async (_name, run) => run(),
    handleResolver: new AtprotoHandleResolverNode({ safeFetch: fetch }),
    clientMetadata: origin.protocol === 'http:' ? buildAtprotoLoopbackClientMetadata({ scope: 'atproto', redirect_uris: [redirect] }) : {
      client_id: `${origin.origin}/.well-known/atproto-client-metadata.json`,
      client_name: 'Idun account connections', client_uri: origin.origin,
      redirect_uris: [redirect], scope: 'atproto',
      grant_types: ['authorization_code'], response_types: ['code'], application_type: 'web',
      token_endpoint_auth_method: 'private_key_jwt', token_endpoint_auth_signing_alg: 'ES256',
      dpop_bound_access_tokens: true, jwks_uri: `${origin.origin}/.well-known/atproto-jwks.json`
    },
    keyset: origin.protocol === 'https:' ? [key] : undefined,
    stateStore: {
      async get(key) { return states.get(key) },
      async set(key, value) { states.set(key, value) },
      async del(key) { states.delete(key) }
    },
    sessionStore: {
      async get(key) { return sessions.get(key) },
      async set(key, value) { sessions.set(key, value) },
      async del(key) { sessions.delete(key) }
    }
  })
  if (request.action === 'metadata') return {
    metadata: client.clientMetadata,
    jwks: { keys: client.jwks.keys.map(key => Object.fromEntries(['kty', 'kid', 'alg', 'use', 'crv', 'x', 'y'].flatMap(name => {
      const value = (key as Record<string, unknown>)[name]
      return typeof value === 'string' ? [[name, value]] : []
    }))) }
  }
  const resolve = async (identifier: string) => {
    const identity = await client.identityResolver.resolve(identifier, { noCache: true, signal: AbortSignal.timeout(10_000) })
    const service = identity.didDoc.service?.find(s => (s.id === '#atproto_pds' || s.id === `${identity.did}#atproto_pds`) && s.type === 'AtprotoPersonalDataServer')
    if (!service || typeof service.serviceEndpoint !== 'string') throw new Error('Missing PDS')
    const pds = new URL(service.serviceEndpoint)
    if (pds.protocol !== 'https:' || pds.username || pds.password) throw new Error('Invalid PDS')
    const handle = identity.handle && identity.didDoc.alsoKnownAs?.includes(`at://${identity.handle}`) ? identity.handle : null
    return { did: identity.did, handle, pds: pds.origin }
  }
  if (request.action === 'begin') {
    const identifier = accountIdentifier(request.identifier)
    const identity = await resolve(identifier)
    const url = await client.authorize(identifier, { scope: 'atproto', state: request.binding })
    if (states.size !== 1) throw new Error('Invalid authorization state')
    const state = states.keys().next().value!
    return { url: url.toString(), stateHash: hashState(state), encryptedState: seal({ states: [...states], expectedDid: identity.did, binding: request.binding, expiresAt: Date.now() + 10 * 60_000 }, keys.stateSecret, request.binding) }
  }
  const proof = unseal(request.encryptedState, keys.stateSecret, request.binding)
  for (const [key, value] of proof.states) states.set(key, value)
  const params = new URLSearchParams(request.params)
  for (const field of ['state', 'code', 'iss', 'error']) if (params.getAll(field).length > 1) throw new Error('Duplicate callback field')
  const { session, state } = await client.callback(params)
  try {
    if (state !== request.binding || session.did !== proof.expectedDid) throw new Error('Account mismatch')
    const identity = await resolve(session.did)
    let grantRevoked = false
    try { await session.signOut()
      grantRevoked = true } catch { /* No credentials survive this one-shot worker. */ }
    return { ...identity, grantRevoked }
  } finally {
    // A mismatched account still needs its grant revoked before exiting.
    if (sessions.size) await session.signOut().catch(() => {})
    sessions.clear()
    states.clear()
  }
}
