# Idun administration

The private administration area is `/admin`. It uses the existing Idun sign-in and Better Auth's admin plugin, pinned with the rest of authentication at 1.7.30. It does not run on the public PDS administrator API.

## First administrator

1. Apply the database migrations to the intended Idun database with `bun run db:migrate`. Migration 0005 adds the plugin fields, registration setting and administrative audit log. It preserves existing user IDs, sessions, authentication secrets and pairwise identifiers.
2. Create and verify the private owner account through the normal Idun flow, using the intended operator's private sign-in email.
3. With the intended deployment's database configured, run `bun run admin:grant operator@example.org`, replacing the example email with that verified account. The command only promotes an existing verified, active private owner. It creates no account/password, rejects persona principals and records the explicit grant.
4. Sign in normally, then open `/admin` or the administration link on `/account`.

No email allowlist auto-promotes new signups. Administrator identity is an explicit database role, not human-verification status. An active non-impersonated session and current verified, unbanned owner record are required on every server operation. Role changes are intentionally an operator command. Never grant a persona principal administrator access.

## What the area provides

- Overview: current database counts, bounded PDS operational status, uncertain social-account operations and recent administrative changes. Counts are aggregates; the dashboard does not display owner/persona relationships or verification documents.
- Accounts: search/pagination over private owners, active-session timestamps, suspension/restoration and single/all-session revocation. Session tokens, IP addresses and browser details are never serialized to HTML. Administrator accounts are protected against these account controls to avoid locking out the operator.
- Applications: an allowlisted read-only view of registered client names, callback addresses, pairwise subjects, PKCE and consent policy. No client secrets or per-user grants appear. Registration and secret handling remain operator tasks.
- Settings: a persistent registration switch and deployment configuration status. Closing registration blocks new password accounts, suppresses unknown-address magic-link creation without exposing membership, and prevents previously issued magic links from creating a new account. Existing accounts keep sign-in and recovery. Feature flags, secrets and production verification/claim-release gates remain deployment-managed.

Raw Better Auth admin HTTP endpoints are disabled. The dashboard invokes its restricted server API through bounded same-origin form actions with fresh authorization and explicit confirmation. The role has no impersonation, user deletion, role-change or password-change permission. Administrative attempts are persisted before account mutations and marked applied/failed afterward. A failure can leave a partially applied operation; inspect the current account state before retrying. Audit entries retain no form body, passwords, bearer tokens or verification proof.

Suspension propagates internally to the account's persona principals and removes their Idun sessions and stored OAuth tokens. Restoration does not restore removed sessions or tokens. These controls do not delete, suspend or modify public PDS accounts or records. Applications may retain independent sessions, and already-issued stateless tokens can remain valid until expiry.

All admin pages are no-store, unindexed and unframed. Native account-control forms work without JavaScript after sign-in. Language selection supports Danish and English. Identity-screen styling remains scoped; public pages are unchanged.

## Read-only PDS monitoring

The dashboard consumes `https://pds.idun.org/.well-known/idun-operations`, an exact authenticated Caddy route. It serves a precomputed allowlisted JSON snapshot, not an administrative reverse proxy. The password is unrelated to PDS administration or account credentials. Authentication uses HTTPS Basic with the fixed username `idun`; Caddy holds only the password hash.

Configure the Idun deployment:

```dotenv
IDUN_PDS_STATUS_URL=https://pds.idun.org/.well-known/idun-operations
IDUN_PDS_STATUS_TOKEN_FILE=/run/secrets/idun-pds-status-password
```

Mount the private password file read-only, owned/readable by the runtime user (UID1000 for the supplied container), mode0600. The operator Mac copy is `~/.config/idun/admin/pds-status-password`. Do not include it in Git, image layers, URLs, logs or browser data. The application rejects broad file permissions, arbitrary endpoint origins/paths, redirects, oversized responses and invalid/future measurements. The production PDS endpoint denies anonymous and incorrect-password access; responses are no-store.

Snapshot producer: `scripts/operations/publish-pds-status.py`, installed on the PDS as `/usr/local/sbin/idun-pds-publish-status`. Backup and monitoring jobs call it through `ExecStopPost`, including after failures. The static snapshot lives at `/var/lib/idun-pds-status/status.json`, `root:caddy`, mode 0640, in a mode 0750 directory. Only that exact authenticated route is served. Keep the existing PDS reverse proxy, public admin denial and OAuth discovery intact.

The snapshot contains PDS response health, the actual scheduled backup/monitor job results, backup creation/upload verification times, version-aware bucket size, disk utilization, TLS expiry and alert configuration presence. A failed scheduled job requires attention even while the last successful backup is still recent. It contains no account inventory, email addresses, private mappings, session data or secret values. Status older than 15 minutes is explicitly stale. Missing/disconnected status is not reported healthy. Backup age above 26 hours, storage at 800 GB, disk usage at 80%, TLS expiry within 14 days and storage measurements older than 2 hours trigger attention. These are measurements, not proof of end-user federation or genuine wallet acceptance. Host-local monitoring still needs an independent external availability check to detect a completely lost VPS promptly.

Operational PDS setup and backup runbook remain private at `~/.config/idun-pds/offsite-operations/README.md`. Preserve the separate age recovery identity and the persistent Idun auth/pairwise/OAuth keys when deploying; never recreate them on startup.
