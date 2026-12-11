export type IdunEnvironment = 'test' | 'production'
export type PrivateEnvironment = Record<string, string | undefined>

export function readConfig(env: PrivateEnvironment) {
  const origin = env.IDUN_ORIGIN ?? 'http://localhost:5173'
  const url = new URL(origin)
  if (env.IDUN_ENVIRONMENT && !['test', 'production'].includes(env.IDUN_ENVIRONMENT)) throw new Error('Invalid Idun environment')
  const environment: IdunEnvironment = env.IDUN_ENVIRONMENT === 'production' ? 'production' : 'test'
  if (url.origin !== origin || url.username || url.password) throw new Error('IDUN_ORIGIN must be an origin')
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error('HTTPS required')
  if (environment === 'production' && url.protocol !== 'https:') throw new Error('Production requires HTTPS')
  const configured = !!(env.DATABASE_URL && env.BETTER_AUTH_SECRET && env.IDUN_PAIRWISE_SECRET)
  if (configured && (env.BETTER_AUTH_SECRET!.length < 32 || env.IDUN_PAIRWISE_SECRET!.length < 32)) throw new Error('Authentication secrets must have at least 32 characters')
  if (configured && env.BETTER_AUTH_SECRET === env.IDUN_PAIRWISE_SECRET) throw new Error('Authentication and pairwise secrets must be different')
  const pdsOrigin = new URL(env.IDUN_PDS_ORIGIN ?? 'https://pds.idun.org').origin
  const operationsStatusUrl = env.IDUN_PDS_STATUS_URL ?? `${pdsOrigin}/.well-known/idun-operations`
  const operations = new URL(operationsStatusUrl)
  if (operations.origin !== pdsOrigin || operations.username || operations.password || operations.search || operations.hash || operations.pathname !== '/.well-known/idun-operations' ||
    (operations.protocol !== 'https:' && !(environment === 'test' && ['localhost', '127.0.0.1'].includes(operations.hostname)))) throw new Error('Invalid PDS operations status endpoint')
  return {
    origin, environment, configured,
    databaseUrl: env.DATABASE_URL,
    secret: env.BETTER_AUTH_SECRET,
    pairwiseSecret: env.IDUN_PAIRWISE_SECRET,
    releaseIdentityClaims: env.IDUN_RELEASE_IDENTITY_CLAIMS === 'true',
    productionVerificationEnabled: env.IDUN_ENABLE_PRODUCTION_VERIFICATION === 'true',
    mailFrom: env.MAIL_FROM,
    smtpUrl: env.SMTP_URL,
    atprotoEnabled: env.IDUN_ATPROTO_ENABLED === 'true',
    atprotoKeyFile: env.IDUN_ATPROTO_KEY_FILE,
    atprotoNodeBinary: env.IDUN_ATPROTO_NODE_BINARY || '/usr/local/bin/node',
    operationsStatusUrl,
    operationsTokenFile: env.IDUN_PDS_STATUS_TOKEN_FILE
  }
}
export type IdunConfig = ReturnType<typeof readConfig>
