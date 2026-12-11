# User-controlled identity continuity

Status: accepted architectural direction, 10 December 2026. This supersedes the hierarchical identity-disclosure proposals in the historical exploration brief and earlier stack/credential notes. Implementation status is explicit below.

Idun helps people maintain continuity and voluntarily connect digital identities. Authentication, human identity verification and identity association are independent capabilities. None is a higher disclosure tier that unlocks or automatically publishes the others. Users decide where identities converge and where they remain separate.

## Independent concepts

| Concept | Purpose | Default visibility |
| --- | --- | --- |
| Private Idun account | Authentication, recovery, managing personas and hosting | Idun control plane only |
| Account verification status | A bounded observation from AltID/EUDI verification | Private; independently consented status only |
| Digital persona | A distinct context the user controls | Private until selected for a service |
| Pairwise subject | Stable continuity for one persona and relying-party sector | That sector only |
| AT Protocol identity | Independent DID, handle and repository | Public protocol identity; no owner or sibling links |
| External account | An account whose control has been proved | Private inventory only |
| Identity association | A specifically authorised relationship between selected identities | Unassociated, one authorised recipient, or explicitly public |

One private account can control multiple personas; a persona may manage multiple AT identities. Selecting a persona does not disclose its inventory of DIDs or external accounts. Sharing one owner, one verification result, email, recovery method or PDS is never an instruction to associate identities.

## Authentication and pairwise subjects

Pairwise identifiers are mandatory. Use `(issuer, subject)` for RP account continuity, never email, display name, DID, verification record or the private Idun key. Subjects are stable for a persona within a sector and different across sectors and personas. Clients sharing a sector intentionally share that persona's subject: unrelated clients must use distinct sectors. A different client ID alone is insufficient separation.

Better Auth and its OAuth provider remain pinned to 1.7.30. The inspected provider computes its native pairwise HMAC from the internal user principal and first registered callback host, using `URL.host` (including a port). It prevents custom claim hooks from replacing `sub`. Consent `referenceId` alone does not change the subject. We therefore use a separate random Better Auth principal for each persona, privately mapped to its owner. No custom subject hashing or claim override is introduced. Test-only sessions exercise these principals with the actual provider.

The pairwise secret, persona principal IDs, issuer and approved sector configuration must survive deployment. Signing keys rotate independently. Back up the pairwise secret separately from signing material; never regenerate it on startup. A compromised/lost pairwise secret requires an explicit continuity migration. Changes to callback host/port, sector algorithm or subject seed also require migration review. The current native implementation does not supply a custom `sector_identifier_uri` registration workflow: register one approved callback host per client, canonicalise it, and reject unrelated clients sharing its sector. Broader sector support is roadmap work, not an accepted arbitrary URL.

The runtime currently permits only `openid` and independently requested `idun:identity`. Ordinary `openid` UserInfo is `{ sub }`. ID tokens contain protocol claims, a pairwise `sub`, fresh transaction nonce and token-specific `at_hash`; no owner/persona key, email, name, image, DID, shared session ID or original authentication time. Public-subject, skip-consent, non-PKCE and logout-session clients are rejected at authorization and token issuance. Resource requests, profile/email scopes, `claims` requests, `max_age`, refresh grants and introspection are outside this privacy profile. Outstanding profile/email UserInfo grants fail closed.

The persisted Bun patch adds `omitAuthTime` and restricted discovery fields to the pinned provider; Idun enables them to advertise pairwise-only subjects and no arbitrary claims requests. Native signing, key persistence, subject computation and token validation remain in Better Auth. Since OIDC requires `auth_time` for certain requests, Idun rejects those requests instead of claiming to satisfy them. Patch removal or dependency upgrades require the privacy suite again. Issuance timestamps and issuer/key metadata are protocol-wide, not a persistent owner/session timestamp, but traffic timing can still correlate activity.

## Persona selection boundary

Implemented foundation: `persona` ownership mapping, internal principal provisioning, inherited verification-status lookup only for explicitly granted status, reserved non-deliverable principal email addresses, and real provider tests for two personas of one owner. These synthetic principals have no copied recovery address, password or legal profile. Their private labels are never claims.

Private management now exposes persona creation and explicit grouping of hosted/connected AT identities at `/account/identities`. Supported PDS provisioning and browser OAuth connection use the same private inventory; see [PDS management](pds-management.md). These management choices do not select an OIDC subject. The secure owner-to-persona OIDC authorization broker remains unimplemented, and existing OIDC sign-in remains the single-account POC.

The broker must authenticate the private owner, validate ownership, and obtain an explicit persona selection for each signed authorization transaction before consent. Bind the selected principal to the exact client, callback, signed query, browser session, nonce and expiry; consume the selection atomically. Use a separate provider session/transaction context from the private management session. Do not select by a caller-supplied persona ID, a mutable global session field or a last-used-persona cookie. Concurrent tabs must not switch each other's identity. Consent and grants must be scoped to the selected persona. The code/access-token principal is immutable after issuance; later selections cannot alter older UserInfo subjects.

Do not silently migrate an existing subject to a newly allocated principal. Inventory any existing RP bindings first. Preserve existing issuer/sub pairs or perform explicit, independently authenticated RP migration. The additive table migration does not change current subjects or create public relationships.

## Human identity verification

Keep the existing AltID/EUDI verifier adapters. Idun is a verifier, not an identity wallet. A private account can hold a short-lived verification status without a persistent government identifier. Legal name, date of birth, CPR and raw government credentials are not required stored fields. The current AltID profile transiently processes a name and discards it; reducing requested attributes further depends on the supported profile. No person deduplication is implied.

An approved client may request `idun:identity` with consent, independently of any association or DID disclosure. Return only current status, provider and test/production environment. Do not release the internal record ID, assurance fixture string or exact verification/credential-expiry timestamps. Status describes a check at issuance, not legal-name disclosure or unique personhood. ID tokens expire after five minutes; the example RP caps a verified session at that token's expiry and records its own receipt time. UserInfo re-evaluates current status. Continued assurance requires rechecking, not a day-long cached badge.

Production verification/release stays separately gated. Genuine AltID wallet interoperability and organisational test-registration applicability remain unverified. Legal/technical permission to request or release a status must be established per deployment; this design does not assert such permission.

## Explicit association

Unassociated is the default: inventory membership creates no proof, public alias or shared claim. A private association discloses only selected endpoints to one authorised RP. Public association requires a separate publication action previewing the exact identities and statement. A private grant never automatically becomes public; associating A with B never automatically includes C or replaces any pairwise identifier.

Before establishing an association, prove current control of every endpoint, including both sides when reconnecting. Use the platform's authenticated flow or a fresh signed challenge, validated against its actual stable account identifier and issuer. Handle text, a copied profile URL, a public DID document or an existing Idun login is insufficient by itself. Separate control evidence from legal identity and from verification status.

For private presentations, bind the selected endpoints, recipient client/audience, requested purpose, fresh verifier nonce, issuance/expiry and fresh proof identifier. Limit presentation lifetime to five minutes, or less if control evidence expires sooner. The recipient validates signature, audience, nonce, time and revocation, then atomically consumes nonce/proof ID before side effects. An audience-bound signature alone does not prevent same-recipient replay or hide plaintext from a recipient forwarding it. Use authenticated back-channel delivery or recipient encryption where confidentiality requires it; no reusable global association ID or owner/persona key in private presentations.

Withdrawal stops future release; revoke outstanding grants and assertions, with recipient notification/status checks appropriate to the chosen profile. Public revocation is a signed withdrawal/status update, not a promise to erase archives, caches, screenshots, historical DID operations or replicated repositories. Disconnecting an external account also invalidates dependent associations. Previously disclosed relationships cannot necessarily be erased.

No association issuer, public lexicon or proprietary proof format is implemented. The [standards assessment](identity-association-standards.md) precedes selecting an interoperable profile. Do not sign a made-up JWT and describe it as a standard account association.

## PDS hosting and portability

PDS hosting is a fundamental Idun capability. On 11 December 2026, Alfred reported that the server built in the separate `idun-pds` repository is deployed at [pds.idun.org](https://pds.idun.org); its public metadata was subsequently read and confirms invite-only registration and the Idun, Vionio and Indlæg handle domains. The repository runs the upstream PDS independently. Idun now has a locally implemented private inventory, persona management and invite-based provisioning adapter, with browser OAuth connection as a separate enabled capability. Production activation and live federation/migration acceptance are distinct from these local checks.

The target management model allows one private account to manage multiple independent AT identities, each with its own DID, handle, repository, signing keys and migration state. Neither an OIDC subject nor an Idun control-plane ID is a DID.

Keep the ownership inventory in Idun's private control database. Public DID documents, repository records, PLC operations and protocol metadata must not contain owner IDs, persona IDs, OIDC subjects, shared per-owner key IDs or sibling identity lists. Use ordinary PDS service endpoints, no owner-bearing paths. Shared hosting reveals a common provider, not proof of a shared owner. Public profile/content choices, reused handles, keys or media can still correlate identities; Idun cannot make public social activity unlinkable.

Provision each identity through supported PDS APIs; prove control before importing an identity into the inventory. No Idun verification or public association is required to host or migrate. Keep portable DID control/recovery, repository and blob export/import, preferences and service-endpoint updates available per identity. Moving one DID must not migrate siblings, change OIDC subjects or publish the private inventory. Idun account deletion must offer migration/export and explain retention before destructive hosting deletion. Idun authentication must not become the sole unrecoverable key to a portable identity.

See [data model](data-model.md), [threat model](threat-model.md) and [implementation roadmap](implementation-roadmap.md).
