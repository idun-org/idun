import type { PrivateEnvironment, IdunEnvironment } from '../config'

export function readPdsConfig(env: PrivateEnvironment, environment: IdunEnvironment) {
  if (env.IDUN_PDS_ENABLED !== 'true') return null
  const origin = new URL(env.IDUN_PDS_ORIGIN ?? 'https://pds.idun.org')
  if (origin.origin !== origin.href.replace(/\/$/, '') || origin.username || origin.password ||
    (origin.protocol !== 'https:' && !(environment === 'test' && ['localhost', '127.0.0.1'].includes(origin.hostname)))) throw new Error('Invalid configured PDS origin')
  const domains = (env.IDUN_PDS_HANDLE_DOMAINS ?? '').split(',').map(value => value.trim().replace(/^\./, '').toLowerCase()).filter(Boolean)
  if (!domains.length || domains.some(domain => !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(domain))) throw new Error('Configure approved PDS handle domains')
  return { origin: origin.origin, domains }
}
export type PdsConfig = NonNullable<ReturnType<typeof readPdsConfig>>
type PdsErrorCode = 'invalid' | 'credentials' | 'factor' | 'unavailable' | 'uncertain' | 'conflict' | 'limited' | 'expired'
export class PdsError extends Error {
  code: PdsErrorCode
  constructor(code: PdsErrorCode) {
    super(code)
    this.code = code
    this.name = 'PdsError'
  }
}
export function validDid(value: string) {
  return /^did:plc:[a-z2-7]{24}$/.test(value) || /^did:web:[a-zA-Z0-9._:%-]+$/.test(value)
}
export function validHandle(value: string) {
  return value.length <= 253 && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(value)
}
export function creationHandle(value: string, config: PdsConfig) {
  const handle = value.trim().toLowerCase()
  const label = handle.split('.')[0]!
  if (!validHandle(handle) || !config.domains.some(domain => handle.endsWith(`.${domain}`) && !handle.slice(0, -domain.length - 1).includes('.')) ||
    !/^[a-z0-9][a-z0-9-]{1,16}[a-z0-9]$/.test(label) ||
    ['admin', 'administrator', 'support', 'mail', 'www', 'root', 'account', 'accounts', 'pds', 'api', 'auth', 'docs', 'verify'].includes(label)) throw new PdsError('invalid')
  return handle
}

// Only the operator-configured hosting origin is reachable. No discovery URLs,
// redirects, administrator credentials or browser-provided endpoints are used.
export function pdsClient(config: PdsConfig, transport: typeof fetch = fetch) {
  async function rpc(method: string, body?: unknown, bearer?: string, verb?: 'POST') {
    let response: Response
    try {
      response = await transport(`${config.origin}/xrpc/com.atproto.server.${method}`, {
        method: verb ?? (body === undefined ? 'GET' : 'POST'), redirect: 'error', signal: AbortSignal.timeout(10000),
        headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      })
    } catch { throw new PdsError('unavailable') }
    const reader = response.body?.getReader()
    let size = 0
    const chunks: Uint8Array[] = []
    try {
      if (reader) while (true) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.length
        if (size > 131072) { await reader.cancel()
          throw new Error() }
        chunks.push(value)
      }
      const bytes = new Uint8Array(size)
      let offset = 0
      for (const chunk of chunks) { bytes.set(chunk, offset)
        offset += chunk.length }
      const data = size ? JSON.parse(new TextDecoder().decode(bytes)) : {}
      if (!response.ok) {
        if (data.error === 'AuthFactorTokenRequired') throw new PdsError('factor')
        if (response.status === 401) throw new PdsError('credentials')
        if (['InvalidInviteCode', 'InvalidHandle', 'InvalidPassword', 'HandleNotAvailable', 'UnsupportedDomain', 'InvalidEmail'].includes(data.error)) throw new PdsError('invalid')
        throw new PdsError('unavailable')
      }
      return data as Record<string, unknown>
    } catch (issue) { if (issue instanceof PdsError) throw issue
      throw new PdsError('unavailable') }
  }
  async function checkedSession(method: 'createAccount' | 'createSession', body: Record<string, string>) {
    const result = await rpc(method, body)
    const refresh = typeof result.refreshJwt === 'string' ? result.refreshJwt : ''
    try {
      if (typeof result.accessJwt !== 'string' || !refresh || typeof result.did !== 'string' || !validDid(result.did)) throw new PdsError('unavailable')
      const session = await rpc('getSession', undefined, result.accessJwt)
      if (session.did !== result.did || typeof session.handle !== 'string' || !validHandle(session.handle) || session.active === false) throw new PdsError('credentials')
      // Reject stale hosting after a migration when the PDS supplies its DID doc.
      if (session.didDoc && typeof session.didDoc === 'object') {
        const doc = session.didDoc as { id?: string, service?: { id?: string, type?: string, serviceEndpoint?: unknown }[] }
        const endpoint = doc.service?.find(service => service.id === '#atproto_pds' || service.id === `${session.did}#atproto_pds`)
        if (doc.id !== session.did || endpoint?.serviceEndpoint !== config.origin) throw new PdsError('credentials')
      }
      if (method === 'createAccount' && session.handle !== body.handle) throw new PdsError('unavailable')
      if (method === 'createSession' && validDid(body.identifier!) && session.did !== body.identifier) throw new PdsError('credentials')
      if (method === 'createSession' && validHandle(body.identifier!) && session.handle !== body.identifier) throw new PdsError('credentials')
      return { did: session.did as string, handle: session.handle, pds: config.origin }
    } catch (issue) {
      // Account creation already succeeded. A later validation/storage recovery
      // must authenticate that account, never create it again blindly.
      if (method === 'createAccount') throw new PdsError('uncertain')
      throw issue
    } finally {
      // The session is proof-only: never persist or return either token.
      if (refresh) await rpc('deleteSession', undefined, refresh, 'POST').catch(() => {})
    }
  }
  return {
    create: (input: { handle: string, email: string, password: string, inviteCode: string }) => checkedSession('createAccount', input),
    connect: (input: { identifier: string, password: string, authFactorToken?: string }) => checkedSession('createSession', { identifier: input.identifier, password: input.password, ...(input.authFactorToken ? { authFactorToken: input.authFactorToken } : {}) })
  }
}
