import { readFile } from 'node:fs/promises'
import { importPKCS8 } from 'jose'
import { createAltIdLoginRequest, receiveAltIdLoginResponse, completeAltIdLogin, loadAltIdPkcs12, createAltIdCredentialBackend, normalizeAltIdIdentity } from '@idun/altid'
import type { AltIdBrowser, AltIdLoginSession, AltIdLoginStore } from '@idun/altid'
import type { ReplayGuard } from '@idun/eudi-verifier'
import type { PrivateEnvironment, IdunConfig } from '../config'
import type { VerificationProvider } from './provider'

export function detectBrowser(userAgent: string): AltIdBrowser {
  if (/SamsungBrowser/i.test(userAgent)) return 'samsung'
  if (/Edg/i.test(userAgent)) return 'edge'
  if (/OPR|Opera/i.test(userAgent)) return 'opera'
  if (/DuckDuckGo/i.test(userAgent)) return 'duck'
  if (/Firefox|FxiOS/i.test(userAgent)) return 'firefox'
  if (/Chrome|CriOS/i.test(userAgent)) return 'chrome'
  return 'safari'
}
const certificates = (pem: string) => pem.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g) ?? []

export function altIdAvailable(env: PrivateEnvironment, config: IdunConfig) {
  return env.ALTID_ENVIRONMENT === config.environment && !!(env.ALTID_RECIPIENT_NAME && env.ALTID_REGISTRATION_TOKEN_FILE &&
    env.ALTID_ISSUER_CERTIFICATES_FILE && env.ALTID_STATUS_CERTIFICATES_FILE && env.ALTID_STATUS_LIST_ORIGINS &&
    ((env.ALTID_PKCS12_FILE && env.ALTID_PKCS12_PASSWORD_FILE && env.ALTID_REGISTERED_CERTIFICATE_FILE) || (env.ALTID_SIGNING_CERTIFICATE_CHAIN_FILE && env.ALTID_SIGNING_PRIVATE_KEY_FILE))) &&
    (config.environment === 'test' || config.productionVerificationEnabled)
}

export function createAltIdProvider(env: PrivateEnvironment, config: IdunConfig, stores: (transactionId: string) => AltIdLoginStore, replayGuard: ReplayGuard, getStatus: VerificationProvider['status']): VerificationProvider {
  // Non-extractable ephemeral response keys stay in this one Bun process. Restarts fail closed.
  type ActiveEntry =
    | { state: 'reserved', expiresAt: number, timeout: ReturnType<typeof setTimeout> }
    | { state: 'active', expiresAt: number, timeout: ReturnType<typeof setTimeout>, session: AltIdLoginSession, request: string }
  const active = new Map<string, ActiveEntry>()
  const release = (id: string) => {
    const entry = active.get(id)
    if (entry) clearTimeout(entry.timeout)
    active.delete(id)
  }
  const expiry = (id: string, expiresAt: number) => {
    const timeout = setTimeout(() => active.delete(id), Math.max(0, expiresAt - Date.now()))
    timeout.unref()
    return timeout
  }
  const sweep = () => {
    for (const [id, entry] of active) if (entry.expiresAt <= Date.now()) release(id)
  }
  let credentials: Promise<Awaited<ReturnType<typeof loadAltIdPkcs12>>> | undefined
  async function loadCredentials() {
    if (!altIdAvailable(env, config)) throw new Error('AltID not configured')
    if (!credentials) credentials = (async () => {
      if (env.ALTID_PKCS12_FILE) return loadAltIdPkcs12({
        pkcs12: await readFile(env.ALTID_PKCS12_FILE),
        password: (await readFile(env.ALTID_PKCS12_PASSWORD_FILE!, 'utf8')).replace(/\r?\n$/, ''),
        registeredCertificate: await readFile(env.ALTID_REGISTERED_CERTIFICATE_FILE!)
      })
      return { certificateChainPem: certificates(await readFile(env.ALTID_SIGNING_CERTIFICATE_CHAIN_FILE!, 'utf8')),
        signingKey: await importPKCS8(await readFile(env.ALTID_SIGNING_PRIVATE_KEY_FILE!, 'utf8'), 'RS256') }
    })().catch(() => { credentials = undefined
 throw new Error('Signing credentials unavailable') })
    return credentials
  }
  return {
    id: 'altid',
    status: getStatus,
    async start({ transactionId, browserSessionId, userAgent }) {
      sweep()
      const origin = env.ALTID_PUBLIC_ORIGIN ?? config.origin
      if (new URL(origin).origin !== origin || !origin.startsWith('https://')) throw new Error('Public verifier HTTPS origin required')
      if (active.size >= 1000) throw new Error('Verifier capacity reached')
      const reservationExpiresAt = Date.now() + 180000
      active.set(transactionId, { state: 'reserved', expiresAt: reservationExpiresAt, timeout: expiry(transactionId, reservationExpiresAt) })
      try {
        const signed = await createAltIdLoginRequest({
          ...await loadCredentials(), registrationToken: (await readFile(env.ALTID_REGISTRATION_TOKEN_FILE!, 'utf8')).trim(),
          environment: config.environment, recipientName: env.ALTID_RECIPIENT_NAME!, claims: [{ attribute: 'full_name', retain: false }],
          browserSessionId, browser: detectBrowser(userAgent), ttlSeconds: 180,
          requestUri: `${origin}/api/verification/altid/request/${transactionId}`,
          responseUri: `${origin}/api/verification/altid/response/${transactionId}`,
          redirectUri: `${config.origin}/api/verification/altid/complete`
        })
        if (active.get(transactionId)?.state !== 'reserved') throw new Error('Transaction unavailable')
        release(transactionId)
        const expiresAt = signed.session.presentation.expiresAt
        active.set(transactionId, { state: 'active', expiresAt, timeout: expiry(transactionId, expiresAt), session: signed.session, request: signed.requestObjectJwt })
        return { walletUrl: signed.walletUrl, expiresAt: new Date(expiresAt) }
      } catch (error) {
        release(transactionId)
        throw error
      }
    },
    async request(transactionId) { sweep()
 const entry = active.get(transactionId)
 return entry?.state === 'active' ? entry.request : null },
    async receive(transactionId, response) {
      sweep()
      const entry = active.get(transactionId)
      if (entry?.state !== 'active') throw new Error('Expired or unavailable transaction')
      // Remove even on failure. One response attempt per transaction.
      release(transactionId)
      const backend = createAltIdCredentialBackend({
        issuerCertificates: certificates(await readFile(env.ALTID_ISSUER_CERTIFICATES_FILE!, 'utf8')),
        statusCertificates: certificates(await readFile(env.ALTID_STATUS_CERTIFICATES_FILE!, 'utf8')),
        statusListOrigins: env.ALTID_STATUS_LIST_ORIGINS!.split(',').map((item) => item.trim())
      })
      return receiveAltIdLoginResponse({ session: entry.session, response, backend, replayGuard,
        loginStore: { takePending: stores(transactionId).takePending, savePending: async (pending) => {
          const normalized = normalizeAltIdIdentity(pending.presentation)
          // Discard all disclosed personal claims before the durable store sees the result.
          await stores(transactionId).savePending({ ...pending, presentation: { docType: normalized.credentialType, validUntil: normalized.validUntil, claims: [] } })
        } }
      })
    },
    async consume(responseCode, browserSessionId) {
      const result = await completeAltIdLogin({ responseCode, browserSessionId, loginStore: stores('') })
      if (!result.validUntil) throw new Error('Missing validity')
      return { provider: 'altid', credentialType: result.docType, expiresAt: new Date(Math.min(result.validUntil, Date.now() + 24 * 60 * 60 * 1000)), assurance: 'pid-holder-bound' }
    },
    cancel(transactionId) { release(transactionId) }
  }
}
