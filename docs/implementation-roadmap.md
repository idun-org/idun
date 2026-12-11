# Identity separation implementation roadmap

This replaces a ladder of identity disclosure with three independent capabilities: authentication, human verification and voluntary association. PDS hosting is a fundamental workstream, not a reward for verification. No dates or production acceptance are implied.

## 1. Privacy foundation — implemented locally

- Add private owner→persona→native principal mapping and internal provisioning; do not migrate existing subjects automatically.
- Enforce pairwise/PKCE/consent policy; restrict scopes and reject unreviewed claims, original auth-time and resource requests.
- Omit shared authentication/verification timestamps; keep opaque access tokens and minimal default UserInfo.
- Test two personas of one synthetic verified account against two distinct staging callback hosts; compare repeat subjects, decoded/validated tokens and UserInfo through restart and signing-key rotation.
- Keep AltID/EUDI adapters, environment gates and live Inlägg BankID unchanged. No real wallet test or Idun account-provider deployment was performed as part of the privacy-foundation work.

## 2. Owner-controlled persona authorization — next release gate

Private persona creation and grouping of social identities are now implemented in account management. Build the separate OIDC persona choice/switching flow with clear private/public boundaries. Bind every OIDC choice to one signed authorization transaction and immutable principal; isolate provider and management sessions. Show only the selected persona and recipient at consent. Never default to the last persona across unrelated services. Support cancellation without disclosure.

Add end-to-end tests for forged/foreign/deleted persona choices, concurrent tabs, expired/replayed selection, consent isolation, old-token stability after switching, account deletion and recovery. Existing single-account sign-in must not be marketed as this flow. Inventory any existing RP subjects before a continuity-preserving migration; no reset of seed/issuer/sector during rollout.

## 3. PDS account management and portability — fundamental

**Hosting deployed; private management implemented locally.** Alfred reported the `idun-pds` server deployed at [pds.idun.org](https://pds.idun.org) on 11 December 2026. Its public metadata confirms invite-only registration. Idun now implements private personas/inventory, invite-based hosted-account creation, private regrouping/removal and browser OAuth connections on the same inventory. Provisioning is disabled by default; live activation remains separate. See [PDS management](pds-management.md).

The provisioning adapter uses supported PDS APIs and never sends owner/persona metadata, stores PDS credentials, or requires administrator access. PostgreSQL tests cover owner isolation, concurrent one-use submission and uncertain-operation recovery. A network-isolated test against the pinned upstream image creates two independent DID/repository identities and verifies temporary-session revocation. Complete live browser OAuth acceptance and per-identity migration/export/recovery acceptance before claiming those operational flows are ready for users.

Acceptance includes two independent hosted repositories, inspection of DID documents/PLC operations/public metadata for forbidden IDs and sibling links, and moving one identity to another PDS while the other identity and OIDC subjects remain unchanged. Preserve standalone PDS operation; no private database sharing or mandatory Idun login in AT clients.

## 4. Explicit associations — standards/profile gate first

Complete the [standards assessment](identity-association-standards.md), choose an interoperable signed-control/attestation profile and implement platform-specific control adapters. Keep inventory entry, control evidence, disclosure consent and published assertion separate.

Implement unassociated/private/public modes with an exact-recipient/private presentation and a separate public preview/publication action. Use short lifetime, audience and fresh nonce binding, atomic replay rejection, withdrawal and revocation; no globally reusable private proof ID. Test missing control of either endpoint, changed handles/issuers, wrong audiences, expired proofs, simultaneous replay, revoked control, withdrawn grants, public-to-private persistence warnings and absence of inferred/transitive associations.

## 5. Verification interoperability and operations — independent gates

Complete genuine AltID test-wallet exchange, organisational registration/trust checks and independent verifier vectors. Request/release only the minimal supported status, without permanent legal attributes. Human verification remains optional for ordinary authentication and association, and never constitutes unique-human proof.

Define permitted RP purposes, recovery/deletion and retention policies, secret/backup continuity, registration-sector review, recipient revocation obligations and public/private consent wording. Run production security and accessibility reviews. Resolve DIGST's cross-device PID/QR requirements before offering remote desktop completion; keep the current same-device flow meanwhile.

## Evidence and limits

Automated native-provider fixtures validate the storage/identifier design; the browser persona broker and signed association issuer remain unimplemented. PDS provisioning has separate contract and isolated upstream-container evidence. See the historical [privacy foundation results](validation/identity-architecture.json), [pairwise validation](validation/pairwise-staging.json), current [PDS management validation](validation/pds-management.json), [threat model](threat-model.md) and existing [UI flow record](identity-ui-flows.md). Synthetic hosts are not network deployments. Do not promote historical brief proposals to implemented status.
