# Continue with Idun — v0.1

Idun is a Svelte 5 / SvelteKit 3 website and proof-of-concept OpenID Connect provider. It adds email/password accounts, email verification, email-link sign-in, password recovery, account management, application consent and AltID PID verification to the existing public website.

The governing [identity architecture](docs/architecture.md) separates authentication, human verification and user-controlled association. Pairwise subjects and persona separation are mandatory design requirements. See the [data model](docs/data-model.md), [threat model](docs/threat-model.md), [standards assessment](docs/identity-association-standards.md) and [implementation roadmap](docs/implementation-roadmap.md). Persona storage/provisioning and native-provider separation tests are implemented; the OIDC persona-selection broker and signed association issuance remain planned. Private persona/inventory management, invite-based PDS provisioning and browser OAuth connection are implemented locally; see [PDS management](docs/pds-management.md). PDS hosting is fundamental, with the separate `idun-pds` toolkit as its current foundation. Historical disclosure hierarchies are superseded.

**A genuine AltID wallet exchange has not yet been completed with this implementation.** Real registration/certificate files already exist outside the repositories, but their test-environment applicability, the encrypted-key password source and the trusted test issuer/status certificates still need confirmation. Production identity verification and claim release are disabled by default. There is no runtime “mark verified” or mock-verification endpoint.

## Repository boundaries

The brief calls the generic repository `euri-verifier`; the existing checkout and GitHub project are actually `eudi-verifier`.

| Repository | Existing responsibilities | v0.1 additions |
| --- | --- | --- |
| `idun` | Public SvelteKit website, Bun deployment | Accounts, PostgreSQL/Drizzle storage, Better Auth 1.7.30 and OAuth Provider 1.7.30, UI, HTTP adapters, transaction binding, consent, first-party client tooling |
| `altid` | Danish PID/DCQL mapping, OCES/PKCS#12 import, signed request objects, wallet links, encrypted-response orchestration, one-time same-browser completion | Configurable registered recipient name, Danish credential-backend policy, minimized identity-result normalization |
| `eudi-verifier` | Generic presentation sessions, ephemeral ECDH-ES keys, encrypted response validation, atomic replay contract | `@owf/mdoc` 0.11.0 credential backend with explicit document/status signer pins, final OpenID4VP transcript, signatures, item digests, validity and signed status-list validation |

Dependency direction remains **Idun → AltID → EUDI verifier**. These are existing libraries, not standalone services, so local package dependencies reuse their built ESM distributions. Idun imports generic replay/verification types as well. Country-specific claims and policy stay behind the AltID adapter. A provider-neutral interface lives in `src/lib/server/verification/provider.ts`; transaction status lives in shared application storage.

`packages/relying-party` is a reusable `openid-client` 6.9.1 client. Indlæg, Vionio and this repository have an isolated `/idun-test` integration behind `IDUN_RP_ENABLED`. It creates a separate local test profile/session; it does not merge native accounts, provision public/federated identities, or modify Swedish Inlägg/BankID. Those test pages are the integration entry points; the existing production login controls are unchanged.

## Setup

Requires Bun 1.4+, PostgreSQL 17+ and OpenSSL 3+ for encrypted PKCS#12 import. Node 24+ runs the official AT Protocol OAuth SDK in a separate process. The repository is self-contained: `packages/altid`, `packages/eudi-verifier` and `packages/relying-party` are Bun workspaces, built in dependency order by the root scripts.

```sh
bun install --frozen-lockfile
bun run build
```

Copy `.env.example` to a Git-ignored private environment file and replace the placeholders. Do not copy real credentials into any repository. SvelteKit **3** uses declared private runtime variables in `src/env.ts` and `$app/env/private`; these replace the SvelteKit 2 `$env/*` imports. CLI scripts read their own process environment. No private environment module is imported into browser code.

```sh
bun --env-file=.env.local run db:migrate
bun run check
bun run build
bun --env-file=.env.local run start
```

There is already a local development server; no second development server is needed. The built standalone Bun server is independently testable. Set the adapter's `ORIGIN` to the same value as `IDUN_ORIGIN`, and configure `HOST`/`PORT` for the deployment. Real wallet-facing endpoints require publicly reachable HTTPS, including in the test environment.

### Account and OIDC configuration

- `DATABASE_URL`: private PostgreSQL connection. Use a separate database and credentials per environment.
- `IDUN_ORIGIN`: exact public origin, no path/trailing slash; issuer is this value, normally `https://idun.org` in production. Do not change it after clients enroll.
- `IDUN_ENVIRONMENT`: `test` or `production`. The UI labels test environments explicitly.
- `BETTER_AUTH_SECRET`: independently generated persistent secret, at least 32 characters. Protect and back up with database recovery material.
- `IDUN_PAIRWISE_SECRET`: a different permanent random secret, at least 32 characters. Changing it changes subjects and breaks client account mappings.
- `SMTP_URL`, `MAIL_FROM`: actual SMTP delivery. Prefer authenticated TLS (`smtps://...:465`). Missing email transport fails delivery; no email links or tokens are printed in logs. Email verification and sign-in links expire after ten minutes.
- `IDUN_RELEASE_IDENTITY_CLAIMS=false`: keep false until the organisation/relying-party and data-sharing arrangements are approved. Only manually registered first-party clients marked by the operator may receive the identity scope's claims.
- `IDUN_ENABLE_PRODUCTION_VERIFICATION=false`: independent gate for production verification and production identity status. Never point production at test trust material.

### AltID configuration and password source

Your TestFlight/test-user access is the wallet side. The organisation's RPR token and OCES signing identity are the requesting side. Confirm with AltID whether an existing production registration is accepted in the test wallet or needs a separate test token. Decoding a token's `iss` is only a configuration clue, not signature validation or proof of its permitted environment.

Configure `ALTID_ENVIRONMENT` to match `IDUN_ENVIRONMENT`, `ALTID_RECIPIENT_NAME` to an exact registered `allowed_names` entry, and `ALTID_PUBLIC_ORIGIN` to the public HTTPS verifier origin. The configured name is checked and included as `dktb-info+json` so the wallet and Idun UI identify the same recipient. The organisation is configuration, not hardcoded application policy.

Use these private files:

- `ALTID_REGISTRATION_TOKEN_FILE`: provisioned RPR registration token.
- `ALTID_PKCS12_FILE`: encrypted `.p12` container.
- `ALTID_REGISTERED_CERTIFICATE_FILE`: the exact uploaded `.cer` file.
- `ALTID_PKCS12_PASSWORD_FILE`: **path to a file containing the password**, never the password itself in an environment variable.
- `ALTID_ISSUER_CERTIFICATES_FILE`: PEM bundle of explicitly pinned credential **signer** certificates for the selected environment.
- `ALTID_STATUS_CERTIFICATES_FILE`: PEM bundle of explicitly pinned status-list **signer** certificates for the same environment.
- `ALTID_STATUS_LIST_ORIGINS`: comma-separated, exact approved HTTPS origins for status-list fetching. Obtain these from the official configuration; do not discover trust from a wallet response.

For local password-file creation:

```sh
bun run config:password
```

This prompts twice without echoing, writes `~/.config/idun/altid/pkcs12-password` with permissions `600` in a `700` directory, and refuses to overwrite an existing file. Only its path goes in the environment. Do not paste the password into chat, shell arguments or source control. On Risved, mount an equivalent secret file owned/readable by the application user. OpenSSL receives the encrypted container on stdin and the password on a separate pipe; plaintext keys are imported only in process memory. JavaScript/process memory cannot be guaranteed to be erased.

The alternative PEM configuration uses `ALTID_SIGNING_CERTIFICATE_CHAIN_FILE` (OCES leaf followed by intermediates, no root) and `ALTID_SIGNING_PRIVATE_KEY_FILE`. Leave these empty when using PKCS#12. Keep all private files outside the build context and source control. Existing `../eudi-credentials` files are not changed by this implementation.

Trust here is explicit leaf-certificate pinning, **not** an implementation of arbitrary RFC 5280 path validation. An issuing CA certificate alone is not a signer pin. Provision and rotate approved issuer/status signer pins out of band. The wallet verifies the RPR token's signature/status; the request builder performs local shape, subject, name and expiry checks and signs with the matching registered OCES key. This does not constitute OCES/RPR certification.

## First-party client registration

Public dynamic registration is disabled. Browser-accessible client creation/update/delete/secret-rotation routes are disabled; the deployed privilege hook denies mutations. Client credentials are separate for each app and environment. The registration CLI permits only `indlaeg.dk`, `test.indlaeg.dk`, `vionio.com`, `test.vionio.com`, and test-only loopback callbacks. Add an exact approved test hostname in the operator command if your deployment uses a different first-party hostname; do not add wildcards.

Create and verify an operator account first. Put that signed-in account's Cookie header in a private `600` file outside the repository and set `IDUN_OPERATOR_SESSION_FILE` for this **offline operator command only**. The command enables administrative client creation only in its own process. It never exposes an admin HTTP route. The operator account owns the registration, so keep that account stable.

```sh
bun --env-file=.env.local run clients:register indlaeg https://test.indlaeg.dk/idun-test/callback /private/path/indlaeg-test-client.json
bun --env-file=.env.local run clients:register vionio https://test.vionio.com/idun-test/callback /private/path/vionio-test-client.json
```

Credentials go to the requested new `600` output file, never stdout. Store the returned client ID and secret in that application's secret configuration. Each registration uses authorization code flow, required S256 PKCE, pairwise subjects and explicit consent. Redirects match exactly. In `test` only, HTTP loopback callbacks are allowed; production requires HTTPS. No resource servers are registered: access tokens are opaque, avoiding the library's JWT-access-token internal-user-ID disclosure for pairwise clients. Do not add JWT resources without revisiting that privacy boundary.

### Client integration

Install/build `idun/packages/relying-party` before installing the Indlæg/Vionio local dependency. Apply `packages/relying-party/migrations/0001_idun_rp.sql` to a separate RP test database. Set the `IDUN_RP_*` placeholders in each application's `.env.example`; `IDUN_RP_ENVIRONMENT` must be `test`, and each application needs its own client registration and exact `/idun-test/callback` URI. Enable `IDUN_RP_ENABLED=true` only on the test deployment. The same optional example is included in Idun at `/idun-test`.

Ordinary authentication is the default. Set `IDUN_RP_REQUIRE_IDENTITY=true` only when independently requesting human verification: the test client then requires an `altid` status claim labelled `test`. The client validates discovery, ID-token signature/JWKS, issuer, audience, nonce, expiration, state and PKCE on the server. It creates/reuses a private local test profile keyed by `(application, issuer, subject)`, never email or name, and uses the generic display label “Idun user”. Its own random session token is hashed in PostgreSQL and placed in an HttpOnly cookie. Raw OAuth tokens are discarded. Verified test sessions expire no later than the ID token; the RP stores its own receipt time instead of a shared verification timestamp. Authentication-only sessions never show a verified status.

This does not automatically link an existing native Vionio/Indlæg account. A future native-account link must require proof of control of both accounts. See `packages/relying-party/README.md` for the reusable adapter contract and maintenance requirements.

## Routes and flow

| Purpose | Route |
| --- | --- |
| Sign-in, registration, recovery | `/sign-in`, `/create-account`, `/auth/reset` |
| Resume signed authorization after email | `/auth/resume` |
| Verification and result states | `/verify` |
| Explicit permissions | `/consent` |
| Account and connected applications | `/account` |
| Discovery | `/.well-known/openid-configuration`, `/.well-known/oauth-authorization-server` |
| Authorization, token, UserInfo | `/api/auth/oauth2/authorize`, `/api/auth/oauth2/token`, `/api/auth/oauth2/userinfo` |
| JWKS and token revocation | `/api/auth/jwks`, `/api/auth/oauth2/revoke` |
| Begin/status/cancel verification | `POST /api/verification/start`, `GET/DELETE /api/verification/:id` |
| Wallet request/response | `/api/verification/altid/request/:id`, `/api/verification/altid/response/:id` |
| Wallet browser return | `/api/verification/altid/complete` |
| Readiness | `/api/health` (`503` if auth/database is unavailable) |

Better Auth signs the original authorization query and verifies it on continuation; Idun does not reconstruct a caller-chosen callback. Email confirmation, identity verification and consent preserve that signed query. Expired requests require restarting from the client. A valid existing Idun session and identity verification skip the corresponding prompts. An untrusted client cannot select arbitrary redirects or register itself.

Verification transactions last three minutes and are tied to the initiating immutable user ID and auth-session ID. Shared PostgreSQL reservations block response replay across workers. Callback processing validates the encrypted envelope, expected state/query/doctype, final transcript, issuer/device ES256 signatures, disclosed-item MSO digests, certificate/MSO validity and trusted signed status lists. Status `1`, status `3`, unknown/unavailable required checks and unconfigured fetch destinations fail closed. Fetches use a timeout, no redirects and bounded response/decompression sizes. Age-only credentials are rejected as identity evidence.

The wallet receives a single-use return code, not identity claims. Browser completion atomically consumes the result, even if the cookie is absent/wrong. Only the matching authenticated user/session can persist a verification. Pending, received, completed, cancelled, expired and failed states are handled; the intermediate `received` state is not shown as verified. Client-supplied success flags never mark an account verified.

### Identity UI flows

Authentication, email confirmation, recovery, verification, consent and connected-application flows are documented in [Identity UI flows](docs/identity-ui-flows.md). The screens retain the existing design and support Danish/English. Application names/hosts come from signed requests and exact registered callbacks. A saved language choice takes precedence over the browser’s language. Verification has distinct pending, received, connection-interrupted, expired, cancelled and failed screens. Users can cancel sign-in and return to the application without granting access.

### Same-device requirement and desktop

AltID 1.0.2 §4.3.1.1 requires same-device with redirect for PID unless the verifier’s phishing resistance does not rely on that session binding (proximity is its example). It also advises against cross-device sensitive presentations. This first identity flow uses same-device wallet handoff and explains how to start the application sign-in on the phone. **Desktop QR identity completion is not implemented.** The exception is not a categorical prohibition of every cross-device design, but the spec does not establish animated QR as an approved remote-PID alternative. The proposed MitID-style flow remains subject to clarification with DIGST and an independently reviewed security design. Age verification remains separate from identity.

The handoff uses the guideline's Danish “Bekræft med AltID” wording, Inter typography, registered recipient name, rounded button treatment, help link and reminder to inspect what is shared. No unofficial AltID logo is fabricated. Official logo asset packaging and real-device visual/interoperability acceptance are still required before claiming full visual guideline compliance.

## Data, privacy and claims

An immutable random UUID is the private Idun account key. Authentication accounts, sessions, email-verification tokens, OAuth clients, authorizations, tokens and encrypted signing keys use the Better Auth schema. A private `persona` table maps owners to independent native provider principals; no existing subject seed is changed by its additive migration. Separate tables hold identity status, verification transactions and replay reservations. The identity record stores provider, PID credential type, environment, verification/expiry times and a descriptive assurance value. Verification lasts until the earlier of credential validity/expected update and 24 hours; this is a POC revalidation policy, not a government assurance certification.

The flow transiently requests `full_name` with `intent_to_retain=false` to establish a holder-bound PID presentation. The name is checked, then discarded before persistence. No CPR number is requested, processed for account matching or stored. Raw presentations are never persisted. Returning users prove control of their Idun account; there is no assumption of a persistent government `sub`, one person per account, or unique-person deduplication. No accounts are merged by name, birth date or email from government credentials.

Only an authorized, operator-registered client with consent and the granted `idun:identity` scope may receive:

```json
{
  "sub": "pairwise-subject-for-this-client-sector",
  "identity_verified": true,
  "identity_provider": "altid",
  "identity_environment": "test"
}
```

These are **Idun-issued statements about a validated presentation**, not the original government-issued credential, legal identity or unique-person proof. Status is evaluated at issuance; it is not a permanent badge. Exact verification/expiry timestamps stay private. Ordinary `openid` UserInfo returns only `sub`. Profile/email scopes, arbitrary claims, original authentication time, shared logout/session IDs, resource JWTs and introspection are outside the current privacy profile. Outstanding profile/email grants must be reauthorised. A persisted Bun patch omits default `auth_time`; requests that would require it are rejected. Email verification is separate. Better Auth's authentication `acr` remains its library-defined value; Idun does not upgrade it based on this separate identity check. Test records are never selected in the production environment, and production verification/status requires its independent enable flag.

## Security and Risved deployment

For the existing Git-triggered project on `deploy.vionio.com`, use the prepared [Risved workspace deployment guide](docs/risved-deployment.md). It covers the selected app folder, persistent private configuration, database attachment and release command.

The Dockerfile builds the in-repository Bun workspaces and exposes the standalone server on port 3000. Build a source-only image from the Idun checkout:

```sh
bun run build:image idun:0.1
```

The build script stages explicit repository sources in a temporary build context. `Dockerfile.dockerignore` restricts a normal repository-root build context to required source/configuration files; credential directories, `.env` files, node_modules and private key containers are excluded. The image includes OpenSSL 3, runs as `bun` and has a health check. Apply database migrations as a release step before routing requests to the new image. Mount secrets at runtime; do not use build arguments for secrets. The container's app user must be able to read mounted files. Both the application and database require persistent configuration/backups; only transient wallet sessions live in process memory.

Run **one Bun process/replica** for this POC. Each AltID transaction's non-extractable ephemeral response key remains in its owning process. A restart loses active wallet transactions and requires a restart of verification; durable shared replay/completion storage still prevents replay. Do not deploy multiple workers until key custody/routing is redesigned and tested. This is a deliberate limitation, not a production-ready clustered verifier.

Configure Risved's HTTPS proxy, forwarded-header trust and `ORIGIN`/`IDUN_ORIGIN` consistently. Strip caller-supplied forwarding headers at the proxy, expose only HTTPS publicly, rate limit abusive public requests at the edge, and do not log query strings for authorization/email/completion URLs or wallet request/response bodies. Auth endpoints also have persistent database-backed limits; verification starts are limited per authenticated session. Sensitive pages use no-store, frame restrictions and generic errors. Authentication and verification pages use no-referrer; the account page uses same-origin to support native form POSTs with strict origin validation while hiding account URLs from external referrers. Structured application logs include event/category only, without credentials or identity claims. Secure cookies are enforced on HTTPS; loopback HTTP is test-only.

Signing keys persist in the database with private keys encrypted using Better Auth's secret. Back up the database **and** the secret securely. JWT keys rotate every 30 days with a 30-day verification grace period. Do not delete still-needed old JWKS rows during rotation; test rotation in staging and keep old public keys until all tokens have expired. Keep the pairwise secret permanent and separate. Access/ID tokens last five minutes; code/query lifetime is ten minutes. Refresh/client-credentials grants are not enabled in v0.1. Revocation and disconnect remove stored opaque tokens; an already issued ID token remains valid until its expiry, and an RP's independent local session is not remotely destroyed by disconnect.

Run ordinary maintenance at least once per minute using the deployment scheduler, without logging personal data:

```sh
bun --env-file=.env.local run verification:cleanup
```

It expires pending transactions, removes expired transactions/replay/email tokens, prunes expired identity records after 30 days, and removes stale rate-limit rows. Review account/session/email retention, backup retention, operator access and incident response before production. No stable government identifier retention policy is implemented because none is stored.

Marcia, Kontrollrum and Risved MCP tools were not available in this session (plugin discovery returned no matches). No external task/memory updates or Risved deployments were performed. The deployment files and runbook are prepared locally; actual secret provisioning, deployment and production log verification remain outstanding.

## Pairwise stability check

A dedicated test uses exactly one synthetic Idun account and admin-registers `https://indlaeg.staging.example/idun-test/callback` and `https://vionio.staging.example/idun-test/callback`. These are reserved synthetic callback hostnames in a local PostgreSQL integration test, not deployed staging hosts. It provisions two private persona principals under that owner and performs two authorization-code/PKCE rounds per persona and app, using fresh native sessions. Between rounds it restarts the provider and expires the signing keys to exercise native rotation. Each persona/sector keeps the same issuer/subject pair, while all four persona/sector combinations have different subjects. Earlier tokens remain bound to their original persona after later selections. Both packages and the manifest are asserted to be exactly 1.7.30. See `test/pairwise-staging.integration.test.ts` and the sanitized `docs/validation/pairwise-staging.json` evidence.

## Token and UserInfo privacy check

The same dedicated test verifies each ID-token signature, issuer, audience and nonce; requires opaque access tokens and omits `resource`; rejects attempts to request unregistered resources/JWT access tokens; compares UserInfo subjects with the validated ID token; and asserts a strict allowed-claim list. It rejects the internal Idun user ID anywhere in token responses/decoded ID tokens/UserInfo, CPR fields/numbers, and raw presentation/proof fields. No raw tokens, client secrets, internal user ID or wallet proofs are written to the evidence file. The identity status is a minimized synthetic test fixture, not a claim that a real AltID proof was tested. Live Inlägg BankID files were not changed.

```sh
IDUN_WRITE_VALIDATION_EVIDENCE=true IDUN_TEST_DATABASE_URL=postgres://<test-user>:<test-password>@<test-host>:5432/<test-database> bun test test/pairwise-staging.integration.test.ts
```

## Validation and remaining work

Current release validation passed 59 Bun integration tests and 8 Node OAuth SDK tests, type checking and the production build. A separate network-isolated test of the pinned upstream PDS created two independent DID/repository identities and confirmed temporary-session revocation. Private management received focused Safari checks; the reopened password-mismatch form has HTTP/source evidence but still needs a visual capture. Provisioning is disabled by default, and live OAuth/migration acceptance remains outstanding. See [PDS management](docs/pds-management.md) and [sanitized evidence](docs/validation/pds-management.json).

Current identity-separation validation: 29 integration tests, type checking and the production build passed. The privacy fixture uses one private owner, two personas, two callback sectors, native pairwise subjects and actual signing-key rotation; the browser persona broker is not implemented. Previous backend validation also passed 30 AltID tests and 28 EUDI tests. Idun and Vionio type checks passed; Indlæg retains three pre-existing newsletter-page type errors and four existing warnings. A built-server smoke check passed real delivery to a local SMTP test mailbox, email confirmation, authenticated account/verification SSR, Danish copy and safely disabled unconfigured AltID. The Docker image also built and ran as non-root UID 1000, with PostgreSQL-backed `/api/health` returning 200 and OpenSSL 3/operator-module loading verified. The UI follow-up completed focused Safari checks at 320, 390 and 1024 CSS-pixel viewport widths, including password/email-link sign-in, recovery email delivery, synthetic verification states, consent and native application disconnection. The disconnected opaque access token was rejected by UserInfo. These are local synthetic tests, not real-phone wallet acceptance or a full accessibility audit. See [Identity UI flows](docs/identity-ui-flows.md) and [sanitized UI validation](docs/validation/ui-flows.json).

Run tests against a **dedicated disposable PostgreSQL database** after applying migrations. Do not point the integration-test variable at production: suites create/delete synthetic accounts and reset the test database's rate-limit rows.

```sh
bun run check
bun run build
IDUN_TEST_DATABASE_URL=postgres://<test-user>:<test-password>@<test-host>:5432/<test-database> bun run test
cd ../eudi-verifier
bun run check
bun test
cd ../altid
bun run check
bun test
```

The Idun suite exercises real PostgreSQL, actual auth/email-verification tokens and OIDC code exchange, consent, two-client pairwise subjects, scoped identity claims, tampering/PKCE/replay rejection, atomic concurrent replay reservations, wrong-browser completion consumption and test/production separation. The relying-party test runs a real local HTTP provider and discovery/JWKS/token exchange, validates signed ID tokens, rejects changed signatures/state and creates/reuses its own local session/profile.

EUDI backend tests build synthetic, cryptographically signed mdocs and signed status lists, exercising real verification; only network delivery of the synthetic signed status list is substituted. They reject wrong nonce, tampered attributes, unpinned signers, expiry, missing status, multiple documents, revoked/stale/unknown status and invalid status signatures. Existing library orchestration tests also retain their explicitly labelled backend stand-ins. No synthetic test fixture is reachable from a deployed verification route.

Remaining acceptance work:

1. Confirm test registration applicability, unlock the encrypted signing key via a private password file, provision verified test signer/status pins and public HTTPS endpoints.
2. Complete a genuine test-wallet presentation on a real device, including cancellation/expiry/browser return and interoperability checks against the official wallet. No real government credential has been validated by this implementation yet.
3. Independently validate the credential backend against external mdoc/transcript test vectors; current signed fixtures are generated with the same maintained mdoc library used to parse/verify them.
4. Approve the relying-party/data-sharing arrangements and operator role before enabling production verification or releasing production claims. Provision production-only trust and registrations separately.
5. Review the original cross-device requirement against the current supported PID security profile, package official AltID visual assets and complete browser/mobile accessibility testing.
6. Deploy/test the feature-flagged Indlæg and Vionio integrations on their test hosts. They currently provide separate test sessions/profiles; native production account linking and account migration are not implemented.
7. Complete production security review, secret/backup management, session-retention policy and multi-worker ephemeral key custody before treating this as a production identity platform.

Official references: [AltID integration and visual guidance](https://www.digitaliser.dk/altid/vejledninger-altid), [Better Auth OAuth Provider](https://better-auth.com/docs/plugins/oauth-provider), [OpenID Connect/pairwise subjects](https://better-auth.com/docs/plugins/oauth-provider/openid-connect), [openid-client](https://github.com/panva/openid-client), [OWF mdoc](https://github.com/openwallet-foundation-labs/identity-common-ts/tree/main/packages/mdoc). AltID technical basis checked: *Integrating with AltID* 1.0.2. Installed library declarations/source were also checked where the documentation index served an earlier patch version.
