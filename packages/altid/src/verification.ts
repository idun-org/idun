import { createPinnedMdocBackend } from '@idun/eudi-verifier'
import type { PinnedMdocOptions, VerifiedMdoc } from '@idun/eudi-verifier'
import { ALTID_PID_DOCTYPE, ALTID_DANISH_NAMESPACE } from './profile.js'

/** Danish PID policy. An age credential never satisfies identity verification. */
export const createAltIdCredentialBackend = (options: PinnedMdocOptions) => createPinnedMdocBackend({ ...options, requireStatus: true })

export function normalizeAltIdIdentity(result: VerifiedMdoc, now = Date.now()) {
  const name = result.claims.find((claim) => claim.namespace === ALTID_DANISH_NAMESPACE && claim.element === 'full_name')
  if (result.docType !== ALTID_PID_DOCTYPE || typeof name?.value !== 'string' || !name.value.trim() ||
    !Number.isFinite(result.validUntil) || result.validUntil! <= now) throw new Error('A current validated PID is required')
  // The name is checked transiently and discarded. No CPR or personal claims leave this boundary.
  return { provider: 'altid' as const, credentialType: result.docType, validUntil: result.validUntil!, assurance: 'pid-holder-bound' as const }
}
