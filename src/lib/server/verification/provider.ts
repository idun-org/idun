export type VerificationStatus = 'pending' | 'received' | 'completed' | 'cancelled' | 'expired' | 'failed'
export interface VerifiedIdentity {
  provider: string
  credentialType: string
  expiresAt: Date
  assurance: string
}
export interface VerificationProvider {
  readonly id: string
  start(input: { transactionId: string, browserSessionId: string, userAgent: string }): Promise<{ walletUrl: string, expiresAt: Date }>
  status(transactionId: string, browserSessionId: string): Promise<{ status: VerificationStatus, expiresAt: Date } | null>
  request(transactionId: string): Promise<string | null>
  receive(transactionId: string, encryptedResponse: string): Promise<{ redirect_uri: string, browser: string }>
  consume(responseCode: string, browserSessionId: string | undefined): Promise<VerifiedIdentity>
  cancel(transactionId: string): void
}
