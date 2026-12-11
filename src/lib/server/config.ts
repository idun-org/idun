import { lstatSync, readFileSync } from 'node:fs'

export type IdunEnvironment = 'test' | 'production'
export type PrivateEnvironment = Record<string, string | undefined>

export function readConfig(env: PrivateEnvironment) {
  let privateEnv: PrivateEnvironment = {}
  if (env.IDUN_RUNTIME_CONFIG_FILE) {
    const info = lstatSync(env.IDUN_RUNTIME_CONFIG_FILE, { throwIfNoEntry: false })
    // The persistent runtime volume is absent during image builds. Missing files
    // leave authentication disabled; keys are never generated or replaced here.
    if (info) {
      if (!info.isFile() || (info.mode & 0o077) !== 0 || info.size > 16384) throw new Error('Private runtime configuration required')
      let value: unknown
      try { value = JSON.parse(readFileSync(env.IDUN_RUNTIME_CONFIG_FILE, 'utf8')) }
      catch { throw new Error('Invalid private runtime configuration') }
      const allowed = ['BETTER_AUTH_SECRET', 'IDUN_PAIRWISE_SECRET', 'SMTP_URL', 'MAIL_FROM']
      if (!value || Array.isArray(value) || typeof value !== 'object' || Object.entries(value).some(([key, item]) => !allowed.includes(key) || typeof item !== 'string')) throw new Error('Invalid private runtime configuration')
      privateEnv = value as PrivateEnvironment
    }
  }
  const secret = env.BETTER_AUTH_SECRET ?? privateEnv.BETTER_AUTH_SECRET
  const pairwiseSecret = env.IDUN_PAIRWISE_SECRET ?? privateEnv.IDUN_PAIRWISE_SECRET
  const origin = env.IDUN_ORIGIN ?? 'http://localhost:5173'
  const url = new URL(origin)
  if (env.IDUN_ENVIRONMENT && !['test', 'production'].includes(env.IDUN_ENVIRONMENT)) throw new Error('Invalid Idun environment')
  const environment: IdunEnvironment = env.IDUN_ENVIRONMENT === 'production' ? 'production' : 'test'
  if (url.origin !== origin || url.username || url.password) throw new Error('IDUN_ORIGIN must be an origin')
  if (url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) throw new Error('HTTPS required')
  if (environment === 'production' && url.protocol !== 'https:') throw new Error('Production requires HTTPS')
  const configured = !!(env.DATABASE_URL && secret && pairwiseSecret)
  if (configured && (secret!.length < 32 || pairwiseSecret!.length < 32)) throw new Error('Authentication secrets must have at least 32 characters')
  if (configured && secret === pairwiseSecret) throw new Error('Authentication and pairwise secrets must be different')
  const pdsOrigin = new URL(env.IDUN_PDS_ORIGIN ?? 'https://pds.idun.org').origin
  const operationsStatusUrl = env.IDUN_PDS_STATUS_URL ?? `${pdsOrigin}/.well-known/idun-operations`
  const operations = new URL(operationsStatusUrl)
  if (operations.origin !== pdsOrigin || operations.username || operations.password || operations.search || operations.hash || operations.pathname !== '/.well-known/idun-operations' ||
    (operations.protocol !== 'https:' && !(environment === 'test' && ['localhost', '127.0.0.1'].includes(operations.hostname)))) throw new Error('Invalid PDS operations status endpoint')
  return {
    origin, environment, configured,
    databaseUrl: env.DATABASE_URL,
    secret,
    pairwiseSecret,
    releaseIdentityClaims: env.IDUN_RELEASE_IDENTITY_CLAIMS === 'true',
    productionVerificationEnabled: env.IDUN_ENABLE_PRODUCTION_VERIFICATION === 'true',
    mailFrom: env.MAIL_FROM ?? privateEnv.MAIL_FROM,
    smtpUrl: env.SMTP_URL ?? privateEnv.SMTP_URL,
    atprotoEnabled: env.IDUN_ATPROTO_ENABLED === 'true',
    atprotoKeyFile: env.IDUN_ATPROTO_KEY_FILE,
    atprotoNodeBinary: env.IDUN_ATPROTO_NODE_BINARY || '/usr/local/bin/node',
    operationsStatusUrl,
    operationsTokenFile: env.IDUN_PDS_STATUS_TOKEN_FILE
  }
}
export type IdunConfig = ReturnType<typeof readConfig>
