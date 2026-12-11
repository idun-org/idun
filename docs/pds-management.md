# Private PDS identity management

Implemented locally, 11 December 2026. The Idun account UI now has `/account/identities` for private personas and a private AT identity inventory. It creates hosted accounts through supported XRPC APIs, moves entries between private personas, and removes private connections without deleting the PDS account. Existing-account connection uses the browser OAuth flow at `/account/social`; Idun does not ask for an existing account's password in that flow.

## Hosting and activation

The deployed PDS's public [describeServer response](https://pds.idun.org/xrpc/com.atproto.server.describeServer) was read on 11 December 2026: it advertises `.idun.org`, `.vionio.com` and `.indlaeg.dk`, and requires invitations. No account was created or changed on that server during this implementation.

Apply the Idun database migrations before using the management routes. Migration 0003 adds the private inventory and provisioning-operation ledger; the separate OAuth migration adds its own short-lived state. Keep `ORIGIN` and `IDUN_ORIGIN` equal to the exact public Idun origin, including scheme and port. Native form submissions must pass the existing strict origin checks; changing CSRF policy is unnecessary.

```dotenv
IDUN_PDS_ENABLED=true
IDUN_PDS_ORIGIN=https://pds.idun.org
IDUN_PDS_HANDLE_DOMAINS=idun.org,vionio.com,indlaeg.dk
```

The defaults leave provisioning disabled. These variables configure hosted account creation, not automatic enrolment, OAuth discovery or an administrative bridge. Private inventory/persona management can operate with provisioning disabled. Existing account connections require the separately configured AT Protocol OAuth client and its protected signing/state key file. The OAuth flow can connect accounts at other supported PDS providers; their passwords are entered only at their provider.

For the release container, the AT Protocol key file must be readable by the `bun` runtime user (UID 1000) and have mode `0600`; the worker rejects group/world-readable files. Preserve its signing key and state secret across releases. Store it outside the image and repository. Risved storage uploads default to `0644`, so verify and restrict the deployed file's ownership/permissions before enabling OAuth.

Operators continue issuing invitations through the existing protected `idun-pds` tooling. No administrator credential, invite-generation capability, PDS database or volume is exposed to Idun or the browser. The creation form accepts a user-held invitation, full handle in an approved domain, separate PDS recovery email/alias and new PDS password. Save the PDS credential independently so account use and recovery do not depend on Idun. The operator's upstream PDS remains authoritative for reserved handles, invitation validity and account policies.

## Ownership and privacy

- A confirmed-email private Idun session is required. Human identity verification is not required.
- Every selected persona and inventory entry is checked against the authenticated owner. Native persona principals cannot act as private owners.
- Each newly created PDS account receives its own native DID and repository. No existing DID is supplied to `createAccount`.
- Only `handle`, the user-chosen PDS `email`, `password` and `inviteCode` are sent in the create request. No Idun owner ID, persona ID/label, OIDC subject, verification record or sibling list is sent.
- Idun persists DID, handle, PDS, private persona membership and control-check timestamps. It does not persist the password, invitation, recovery email or PDS access/refresh tokens. Returned creation tokens are used for an authenticated `getSession` check, then the temporary session is revoked through `deleteSession`.
- No profile or repository record, public alias, DID document or association proof is published by this integration. The DID/handle and ordinary AT activity remain public according to the protocol. Ordinary OIDC responses remain pairwise and do not acquire a DID or inventory claim.
- Moving an entry changes private grouping only. Removing it preserves the PDS account, its data, keys and independent authentication. Reconnection requires fresh control proof. Another owner's existing DID connection is never silently transferred.

Passwords, invitation codes, callbacks and response bodies must stay out of request logs and analytics. The routes use no-store responses, frame protection, bounded form bodies, strict Origin validation and explicit consent. PDS transport is fixed to an operator-configured origin, refuses redirects, has a ten-second request deadline and bounds JSON responses. Users cannot supply an arbitrary PDS URL to the provisioning adapter.

## Failure and concurrency

Each provisioning request is bound to the private session and a one-use, ten-minute operation ID. The server validates ownership, limits attempts to six per owner per hour, refuses new provisioning when the private inventory already has twenty entries, and atomically consumes the operation before contacting the PDS. Concurrent or replayed submissions cannot create a second account using the same operation.

Account creation has no upstream idempotency key. A lost response or failed validation after creation is therefore **uncertain**, not an invitation to retry blindly. A crash leaves a pending operation that becomes uncertain after two minutes. Use the existing-account OAuth connection with the intended handle to prove control and recover the private entry; a fresh matching proof reconciles the ledger. If OAuth is unavailable, retain the PDS credentials and contact the operator before creating another account. Idun never automatically deletes a possibly created PDS account as compensation.

Successful/remediated rows and failed/draft operation rows need bounded cleanup; uncertain rows remain for recovery until resolved. This ledger contains no credentials. Owner deletion must first resolve pending provisioning and disconnect the private inventory; do not turn Idun account deletion into automatic destructive PDS deletion.

## Validation

`test/pds.integration.test.ts` uses real PostgreSQL and an explicitly labelled XRPC contract fixture for owner isolation, two personas, distinct DIDs, credential minimisation, concurrent one-use submission, proof checks, foreign-owner rejection, private moves/removal and uncertain-creation recovery.

`bun run test/pds-container.ts` tests the actual source client against the pinned upstream PDS image `0.4.600` / bundled PDS `0.6.0`. It runs with `--network none` and RAM-only PDS storage. A local PLC document/delivery fixture replaces the public directory; the PDS itself creates two accounts, distinct DID/repository signing keys and readable repositories. The test verifies temporary session revocation. No public PLC write, live federation, live-account migration or production activation is implied.

The existing pairwise OIDC/privacy tests continue independently. Browser persona selection for OIDC authorization, public/private signed associations, and a migration wizard remain separate work. Migration continues through supported AT procedures; the Idun inventory does not bind or replace DID control or recovery keys.

The latest combined run, including administration, passed 58 Bun integration tests and 8 Node OAuth SDK tests, with zero Svelte-check errors/warnings and a successful production build. Focused native Safari checks covered the inventory at 320, 390 and 1024 CSS-pixel viewport widths, persona creation, private regrouping and mobile validation/recovery copy. A built-server HTTP check confirmed that a password mismatch reopens the creation form, preserves the safe handle and omits the password, invitation and recovery email. A screenshot of that reopened error form remains outstanding; the final visual review is therefore partial. These checks do not constitute a full accessibility audit. See [sanitized validation](validation/pds-management.json).
