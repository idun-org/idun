import * as env from '$app/env/private'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import nodemailer from 'nodemailer'
import { readConfig } from './config'
import * as schema from './db/schema'
import { createIdunAuth } from './auth-core'
import { identityService } from './identity'
import { pdsClient, readPdsConfig } from './pds/client'
import { pdsService } from './pds/service'
import { socialService } from './atproto/service'
import { adminService } from './admin/service'
import { altIdAvailable } from './verification/altid'

export const config = readConfig(env)
function createRuntime() {
  if (!config.configured) return null
  const sql = postgres(config.databaseUrl!, { max: 5, connect_timeout: 5, idle_timeout: 20, onnotice: () => {} })
  const db = drizzle(sql, { schema })
  const mail = config.smtpUrl ? nodemailer.createTransport(config.smtpUrl) : null
  const auth = createIdunAuth(db, config, async (email, url, kind) => {
    if (!mail || !config.mailFrom) throw new Error('Email delivery is not configured')
    await mail.sendMail({ from: config.mailFrom, to: email, subject: kind === 'verify' ? 'Idun · Verify your email / Bekræft din e-mail' : kind === 'reset' ? 'Idun · Reset password / Nulstil adgangskode' : 'Idun · Sign in / Log ind', text: `Idun\n\n${url}\n\nOnly use this link if you requested it. Brug kun linket, hvis du har bedt om det.` })
  })
  const pdsConfig = readPdsConfig(env, config.environment)
  return { db, sql, auth, identity: identityService(db, config), pds: pdsService(db, pdsConfig, pdsConfig ? pdsClient(pdsConfig) : null), social: socialService(db, config), admin: adminService(db, auth, config, { pds: !!pdsConfig, wallet: altIdAvailable(env, config) }) }
}
export const runtime = createRuntime()
