import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { readConfig } from '../src/lib/server/config'
import * as schema from '../src/lib/server/db/schema'
import { grantAdministrator } from '../src/lib/server/admin/bootstrap'

const config = readConfig(process.env)
const email = process.argv[2]?.trim().toLowerCase()
if (!config.configured || !email || !/^[^\s@]+@[^\s@]+$/.test(email)) throw new Error('Usage: bun run admin:grant <verified-owner-email>, with the target database configured')
const sql = postgres(config.databaseUrl!, { max: 1, onnotice: () => {} })
try {
  await grantAdministrator(drizzle(sql, { schema }), email)
  console.info('Administrator access granted to the verified account. No account or password was created.')
} finally { await sql.end() }
