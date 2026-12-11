import postgres from 'postgres'
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')
const db = postgres(process.env.DATABASE_URL, { max: 1, onnotice: () => {} })
try {
  await db.begin(async (tx) => {
    await tx`UPDATE verification_transaction SET status = 'expired', result = NULL, completion_hash = NULL WHERE expires_at < now() AND status IN ('pending', 'received')`
    await tx`DELETE FROM verification_transaction WHERE expires_at < now() - interval '1 day'`
    await tx`DELETE FROM verification_replay WHERE expires_at < now()`
    await tx`DELETE FROM atproto_flow WHERE expires_at < now()`
    await tx`UPDATE pds_operation SET status = 'uncertain' WHERE status = 'pending' AND started_at < now() - interval '2 minutes'`
    await tx`DELETE FROM pds_operation WHERE (status = 'draft' AND expires_at < now()) OR (status IN ('complete', 'rejected') AND created_at < now() - interval '30 days')`
    await tx`DELETE FROM identity_verification WHERE expires_at < now() - interval '30 days'`
    await tx`DELETE FROM verification WHERE expires_at < now()`
    await tx`DELETE FROM oauth_access_token WHERE expires_at < now()`
    await tx`DELETE FROM oauth_refresh_token WHERE expires_at < now()`
    await tx`DELETE FROM session WHERE expires_at < now()`
    await tx`DELETE FROM rate_limit WHERE last_request < ${Date.now() - 86400000}`
  })
  console.info(JSON.stringify({ event: 'verification_cleanup_completed' }))
} finally { await db.end() }
