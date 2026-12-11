export type WorkerConfig = { origin: string, keyFile: string }
export type ProofIdentity = { did: string, handle: string | null, pds: string, grantRevoked: boolean }
export type BeginResult = { url: string, stateHash: string, encryptedState: string }
export type WorkerRequest = WorkerConfig & (
  { action: 'metadata' } |
  { action: 'begin', identifier: string, binding: string } |
  { action: 'complete', params: string, binding: string, encryptedState: string }
)
export type MetadataResult = { metadata: Record<string, unknown>, jwks: { readonly keys: readonly unknown[] } }
export type WorkerResult = BeginResult | ProofIdentity | MetadataResult

export function accountIdentifier(value: string) {
  const identifier = value.trim().replace(/^@/, '')
  if (identifier.length > 253) throw new Error('Invalid account identifier')
  if (/^did:plc:[a-z2-7]{24}$/.test(identifier) || /^did:web:[A-Za-z0-9._:%-]+$/.test(identifier)) return identifier
  if (!/^(?=.{3,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z][a-zA-Z0-9-]*$/.test(identifier)) throw new Error('Enter an AT Protocol handle or DID')
  return identifier.toLowerCase()
}
