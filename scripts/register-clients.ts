import { readFile, writeFile } from 'node:fs/promises'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { readConfig } from '../src/lib/server/config'
import * as schema from '../src/lib/server/db/schema'
import { createIdunAuth } from '../src/lib/server/auth-core'

// Offline operator command. No registration route is exposed by the deployed app.
const config = readConfig(process.env)
if (!config.configured) throw new Error('Configure DATABASE_URL, BETTER_AUTH_SECRET and IDUN_PAIRWISE_SECRET')
const name = process.argv[2]
const redirectUri = process.argv[3]
const output = process.argv[4]
if (!['indlaeg', 'vionio'].includes(name ?? '') || !redirectUri || !output) throw new Error('Usage: bun run clients:register <indlaeg|vionio> <exact-callback-url> <secret-output-file>')
const callback = new URL(redirectUri)
if (callback.hash || callback.username || callback.password || (callback.protocol !== 'https:' && !(config.environment === 'test' && ['localhost', '127.0.0.1'].includes(callback.hostname)))) throw new Error('Invalid callback URL')
const allowedHosts = name === 'indlaeg' ? ['indlaeg.dk', 'test.indlaeg.dk'] : ['vionio.com', 'test.vionio.com']
if (!allowedHosts.includes(callback.hostname) && !(config.environment === 'test' && ['localhost', '127.0.0.1'].includes(callback.hostname))) throw new Error('Only trusted first-party callback hosts are allowed')
const connection = postgres(config.databaseUrl!, { max: 1 })
try {
  const auth = createIdunAuth(drizzle(connection, { schema }), config, async () => { throw new Error('No email from operator command') }, true)
  if (!process.env.IDUN_OPERATOR_SESSION_FILE) throw new Error('Provide IDUN_OPERATOR_SESSION_FILE containing your signed-in Idun Cookie header')
  const cookie = (await readFile(process.env.IDUN_OPERATOR_SESSION_FILE, 'utf8')).trim()
  const client = await auth.api.adminCreateOAuthClient({ headers: new Headers({ Cookie: cookie }), body: {
    client_name: name === 'indlaeg' ? 'Indlæg' : 'Vionio', redirect_uris: [callback.href],
    scope: 'openid idun:identity', grant_types: ['authorization_code'], response_types: ['code'],
    require_pkce: true, subject_type: 'pairwise', skip_consent: false, token_endpoint_auth_method: 'client_secret_basic',
    metadata: { idunIdentityAllowed: true, environment: config.environment, application: name }
  } })
  await writeFile(output, JSON.stringify(client, null, 2) + '\n', { mode: 0o600, flag: 'wx' })
  console.info('Client registered. Credentials written to the private output file.')
} finally { await connection.end() }
