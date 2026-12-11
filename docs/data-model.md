# Identity data model

This document distinguishes the implemented migration from planned entities. All ownership relationships below are private control-plane data, never an externally serialised account object. The [architecture](architecture.md) governs disclosure.

## Implemented storage

| Entity | Identity / relationship | Minimisation and constraints |
| --- | --- | --- |
| Better Auth `user` | Private login account, or an internal persona principal | Random stable ID. A private account has its recovery email and optional display name; neither is an external default claim. |
| `persona` (migration 0002) | Random ID, `owner_id → user`, unique `principal_id → user`, private label, creation time | One owner to many principals. Principal has generic name and random `@personas.invalid` address, no password or copied owner attributes. Ownership cannot be nested through the provisioning service. |
| `hosted_identity` (migration 0003) | Unique DID, private persona membership, handle/PDS cache, connection/control times | Holds hosted or OAuth-proved AT identities. Explicit ownership checks; no automatic public relationships, PDS credentials or OIDC subject fields. |
| `pds_operation` (migration 0003) | Private owner/session, one-use operation, selected persona, handle, lifecycle/expiry | No passwords, invitations, recovery email or PDS tokens. Ambiguous creation stays uncertain until reconciled by fresh control proof. |
| Auth account / session | Better Auth credential and session rows | Credential linking remains disabled. Persona principal is not an external account association. Reserved principal email cannot be used in email authentication/recovery requests. |
| OAuth client | Admin-registered client, callback sector, pairwise subject type, scopes/policy | No public registration. Authorization/token guards enforce pairwise, PKCE, consent and restricted claims. Same-sector correlation must be reviewed at registration. |
| OAuth consent / code / token | Native principal and client binding | Bind to a selected persona principal before issuance. Opaque access tokens; do not expose internal token/session rows. |
| Identity verification | Private owner, provider/type/environment/status/internal timestamps/assurance | No legal name, DOB, CPR, raw credential or presentation. External status omits record identifiers and precise check/expiry times. |
| Verification transaction / replay | Private account/session, expiry, minimal completion metadata and replay hashes | Existing single-use browser binding and cleanup; transient wallet response-key custody remains process-local. |
| JWKS | Persisted signing keys | Rotate independently of the separately stored pairwise secret. No per-owner public signing key. |

The persona owner foreign key uses `RESTRICT`: deleting an owner must not orphan usable principal sessions/tokens. Disconnect its private AT inventory and delete/revoke each principal first; principal deletion cascades its mapping and native grants. A future deletion flow must perform this lifecycle transactionally. Private persona creation requires the confirmed owner's session; no anonymous persona provisioning or owner-delete shortcut is added here. The native user table is an implementation detail, not a claim that each persona is a different human.

The persona/inventory migrations are additive and allocate no personas for existing users. No existing subject seeds, verification records or clients are rewritten. Private account-management screens now use this foundation. OIDC sign-in is still the separate single-account flow until its transaction-bound persona broker is implemented.

## Planned control-plane entities

These are schema requirements for subsequent migrations, not tables or release APIs already implemented. Add database constraints and authorization tests alongside each feature, rather than deploying writable empty association tables before proof validation exists.

| Entity | Required fields and relationships | Important constraints |
| --- | --- | --- |
| Persona authorization selection | Owner session, selected principal, exact signed request hash, client/callback, nonce hash, expiry, consumed time | Fresh per-flow binding; owner membership check; atomic take; concurrent tabs isolated. Never read a mutable selection at token/UserInfo time. |
| AT identity lifecycle extension | Existing private inventory plus hosting/migration state and protected recovery references if necessary | Basic DID/handle/PDS inventory exists. Add migration orchestration without moving key custody into Idun or publishing owner/sibling identifiers. |
| External account | Private inventory entry, provider issuer, stable platform subject, display handle, control-check expiry | Handles are mutable labels. Scope lookup to authorised owner; do not infer relationships or merge accounts by email. Credential tokens, when necessary, are encrypted and narrowly scoped; discard proof-only tokens. |
| Control challenge | Owner/session, exact endpoint, purpose, provider/issuer, callback, random challenge/state hashes, expiry, consumed time | Proof must cover the selected account. Atomic single use; verify issuer/audience/PKCE/signatures as appropriate. Retain outcome/method, not raw government proof. |
| Association / endpoint | Private random edge ID, explicitly selected endpoints, control-evidence references, revision, created/revoked times | No inferred/transitive edges. All endpoints currently controlled. Internal edge ID stays private. Creating an inventory entry does not publish an edge. |
| Association disclosure grant | Edge/revision, mode, exact authorised RP audience, minimal fields, purpose, validity, withdrawal | Private and public grants are separate decisions. No generic wildcard audience or default public state. Unassociated normally means no disclosure grant. |
| Presentation replay | Recipient, hash of fresh nonce/proof ID, expiry/consumed time | Unique atomic reservation at recipient; one fresh presentation per audience/transaction. Do not reuse a globally stable credential ID for private presentations. |
| Public publication / revocation | Exact approved public statement, chosen standard/profile, verification/status references, withdrawal state | Publication is explicitly authorised and its history may be permanent. Revocation does not imply erasure. No list-by-owner public endpoint. |

Ownership checks must cover every join: session → private owner → persona → endpoint → association → recipient grant. References alone do not confer permission. Associate only selected endpoints, not their complete owner inventory. Control evidence and disclosure consent have separate expiry/revocation.

## Disclosure boundary

Private database rows are never spread into claims or public PDS payloads. Build external responses from explicit allowlists. No owner ID, principal ID, persona ID, verification ID, exact private timestamps, recovery email, common avatar, external account list or raw proof is an automatic field. A DID is released only for a specifically selected social identity or separately consented association. Explicit associations add scoped evidence; they never replace the RP's pairwise subject.

Retention must be bounded by purpose: short-lived challenges/replay rows until safe expiry, status until its existing cleanup window, and association control/grant metadata only while needed plus an agreed incident window. Define deletion, backup expiry and recipient retention in the privacy notice before production. An operator can correlate the private mapping; access control, audit redaction and backup protection are therefore essential.
