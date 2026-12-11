import { createHash, createPublicKey, verify, X509Certificate } from 'node:crypto'
import { CoseKey, DeviceResponse, SessionTranscript, Verifier } from '@owf/mdoc'
import type { MdocContext } from '@owf/mdoc'
import type { MdocVerificationBackend } from './verify.js'

/** Exact document/status signer pins, provisioned out of band. No wallet-supplied trust. */
export interface PinnedMdocOptions {
  issuerCertificates: readonly string[]
  statusCertificates: readonly string[]
  statusListOrigins: readonly string[]
  requireStatus?: boolean
}

export function createPinnedMdocBackend(options: PinnedMdocOptions): MdocVerificationBackend {
  const issuers = options.issuerCertificates.map((pem) => new Uint8Array(new X509Certificate(pem).raw))
  const statuses = options.statusCertificates.map((pem) => new Uint8Array(new X509Certificate(pem).raw))
  if (!issuers.length || !statuses.length || !options.statusListOrigins.length) throw new Error('Explicit mdoc trust is required')
  const origins = new Set(options.statusListOrigins.map((value) => {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.origin !== value) throw new Error('Invalid status origin')
    return value
  }))
  const context: MdocContext = {
    fetch: async (input, init) => {
      const url = new URL(input)
      if (!origins.has(url.origin) || url.username || url.password) throw new Error('Untrusted status destination')
      const response = await fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error('Status unavailable')
      return response
    },
    fetchLimits: { maxResponseBytes: 1_048_576 },
    crypto: {
      random: (length) => crypto.getRandomValues(new Uint8Array(length)),
      digest: async ({ digestAlgorithm, bytes }) => new Uint8Array(createHash(digestAlgorithm.replace('-', '').toLowerCase()).update(bytes).digest())
    },
    cose: { sign1: {
      sign: async () => { throw new Error('Verifier cannot sign credentials') },
      verify: async ({ algorithm, key, signature, toBeVerified }) => {
        if (algorithm !== -7 || key.jwk.kty !== 'EC' || key.jwk.crv !== 'P-256') return false
        return verify('sha256', toBeVerified, { key: createPublicKey({ key: key.jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }, signature)
      }
    } },
    x509: {
      getSubjectNameField: ({ certificate, field }) => {
        const subject = new X509Certificate(certificate).subject
        return subject.split('\n').filter((part) => part.startsWith(`${field}=`)).map((part) => part.slice(field.length + 1))
      },
      getPublicKey: async ({ certificate, algorithm }) => {
        if (algorithm !== undefined && algorithm !== -7) throw new Error('Unsupported signature algorithm')
        return CoseKey.fromJwk(new X509Certificate(certificate).publicKey.export({ format: 'jwk' }) as Record<string, unknown>)
      },
      verifyCertificateChain: ({ x5chain, trustedCertificates, now = new Date() }) => {
        const leaf = x5chain[0]
        if (!leaf || !trustedCertificates.some((pin) => Buffer.from(pin).equals(Buffer.from(leaf)))) throw new Error('Untrusted signer')
        const cert = new X509Certificate(leaf)
        if (!(now.getTime() >= Date.parse(cert.validFrom) && now.getTime() <= Date.parse(cert.validTo))) throw new Error('Expired signer')
        // Explicit leaf pinning: no assertion that a partial chain is RFC 5280 validated.
        return { chain: [leaf] }
      },
      getCertificateData: ({ certificate }) => {
        const cert = new X509Certificate(certificate)
        return { issuerName: cert.issuer, subjectName: cert.subject, serialNumber: cert.serialNumber,
          thumbprint: cert.fingerprint256.replaceAll(':', '').toLowerCase(), notBefore: new Date(cert.validFrom), notAfter: new Date(cert.validTo), pem: cert.toString() }
      }
    }
  }
  return {
    async verify({ deviceResponse, expected }) {
      const response = DeviceResponse.decode(deviceResponse)
      if (response.status !== 0 || response.documents?.length !== 1 || response.documentErrors?.length) throw new Error('Expected one successful document')
      const doc = response.documents[0]!
      const mso = doc.issuerSigned.issuerAuth.mobileSecurityObject
      if (doc.docType !== expected.query.credentials[0].meta.doctype_value || mso.docType !== doc.docType) throw new Error('Wrong document type')
      if ((options.requireStatus ?? true) && !mso.status?.statusList) throw new Error('Missing credential status')
      const transcript = await SessionTranscript.forOid4Vp({
        clientId: expected.clientId, responseUri: expected.responseUri, nonce: expected.nonce,
        jwkThumbprint: new Uint8Array(Buffer.from(expected.encryptionKeyThumbprint, 'base64url'))
      }, context)
      const checked = await Verifier.verifyDeviceResponse({ deviceResponse: response, sessionTranscript: transcript,
        trustedCertificates: [{ issuance: issuers, status: statuses }], now: new Date(expected.now), skewSeconds: 0,
        status: { maxDecompressedBytes: 1_048_576 }
      }, context)
      if (mso.status?.statusList && checked.documents[0]?.statusList?.statusList.getStatus(mso.status.statusList.idx) !== 0) throw new Error('Credential not current')
      const validUntil = Math.min(mso.validityInfo.validUntil.getTime(), mso.validityInfo.expectedUpdate?.getTime() ?? Infinity)
      if (!(validUntil > expected.now)) throw new Error('Credential needs renewal')
      return {
        docType: doc.docType, validUntil,
        claims: expected.query.credentials[0].claims.flatMap(({ path }) =>
          (doc.issuerSigned.getIssuerNamespace(path[0]) ?? []).filter((item) => item.elementIdentifier === path[1])
            .map((item) => ({ namespace: path[0], element: item.elementIdentifier, value: item.elementValue })))
      }
    }
  }
}
