# Git deployment on deploy.vionio.com

The Idun project tracks `idun-org/idun` on `main`; a push triggers its webhook. The PDS stays on its separate Hetzner VPS. The first backend release requires configuration beyond the earlier public website: its Idun project had no environment variables or PostgreSQL attachment when inspected on 11 December 2026.

## Prepared project settings

| Setting | Value |
| --- | --- |
| App directory | `apps/idun` |
| Server runtime | Bun 1.4.3 |
| Build command | `bun run build` |
| Start command | `bun run start` |
| Release command | `bun run release` |
| Database | Private managed PostgreSQL attached to this Idun project |

The thin deployment workspace builds and runs the existing root application. Selecting it makes Risved copy the full workspace before installation; its default root build installs before copying workspace manifests and fails. Risved rejects `.` as an app-directory setting.

The deployment build includes the official Node 24.22.0 Linux executable, verified against pinned upstream SHA-256 checksums, and its licence. Only the AT Protocol proof worker uses it. The startup script runs the application as UID 1000. The release step restricts private-file permissions/ownership, verifies the OAuth worker and runs the database migrations before switching traffic.

## Persistent configuration

The application volume is mounted at `/app/data`. Keep these three operator-provisioned files private and backed up:

- `/app/data/idun-runtime.json`: independent permanent `BETTER_AUTH_SECRET` and `IDUN_PAIRWISE_SECRET`, plus `SMTP_URL` and `MAIL_FROM`.
- `/app/data/idun-atproto-client.json`: the existing OAuth signing key and state secret.
- `/app/data/idun-pds-status-password`: the separate read-only operational-feed password.

Runtime files require mode `0600`, readable by UID 1000. Risved uploads initially use mode `0644`; the release command restricts them before the application starts. The runtime-config reader accepts only the four named keys, rejects symlinks, oversized/group-readable files and malformed input, and keeps explicit environment values authoritative. Missing private files leave authentication unconfigured; no keys are generated or rotated at startup.

Set these non-secret environment values:

```dotenv
ORIGIN=https://idun.org
IDUN_ORIGIN=https://idun.org
IDUN_ENVIRONMENT=test
IDUN_RUNTIME_CONFIG_FILE=/app/data/idun-runtime.json
IDUN_ATPROTO_ENABLED=true
IDUN_ATPROTO_KEY_FILE=/app/data/idun-atproto-client.json
IDUN_ATPROTO_NODE_BINARY=/app/build/idun-node
IDUN_PDS_ENABLED=true
IDUN_PDS_ORIGIN=https://pds.idun.org
IDUN_PDS_HANDLE_DOMAINS=idun.org,vionio.com,indlaeg.dk
IDUN_PDS_STATUS_URL=https://pds.idun.org/.well-known/idun-operations
IDUN_PDS_STATUS_TOKEN_FILE=/app/data/idun-pds-status-password
IDUN_RELEASE_IDENTITY_CLAIMS=false
IDUN_ENABLE_PRODUCTION_VERIFICATION=false
```

Risved supplies the database URL from its attachment. Do not copy the PDS database, PDS administrator credential, AltID production credentials or PDS account passwords into Idun. Operator access uses the existing verified-owner grant command; no email-based automatic promotion occurs.

## Rollout and continuity

These are prepared values, not a record that production settings or private files have been applied.

Preserve the application volume, PostgreSQL volume and all permanent secrets on every release/rollback. Do not create replacement keys for an already-initialised account service. This first setup is only appropriate because the inspected project has no prior backend configuration. The single application process runs the existing cleanup CLI at startup and every minute, without overlapping jobs. A failed/timed-out job emits a bounded event and retries on the next tick. Risved's HTTP-only scheduler is not used for this private operation. Back up the database together with the private files before enrolling users.

Acceptance requires a healthy database-backed `/api/health`, accessible sign-in, public minimal OAuth metadata/JWKS, actual email receipt, private persona management and a real existing-account OAuth return from `pds.idun.org`. Backend activation does not imply a genuine AltID wallet test or completed per-identity migration acceptance. Live Inlägg BankID is outside this rollout.
