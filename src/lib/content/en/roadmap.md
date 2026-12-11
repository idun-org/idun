The account service and wallet libraries are experimental. The phases below have no promised dates; features need testing before wider use.

## 01 — Wallet identity verification

**Experimental.** The EUDI verifier and AltID adapter have tests using synthetic credentials. Next: complete a real AltID exchange, confirm trusted certificates and test on real devices. Other European wallets need separate integrations.

## 02 — Continue with Idun

**Experimental.** Accounts, email verification, password and email-link sign-in, recovery, consent, connected applications and an OpenID Connect provider are implemented. Testing and operational preparation remain.

## 03 — Multiple independent services

**In development.** A reusable client package and test routes exist for Idun, Indlæg and Vionio. They aren't a public network of connected services. Existing accounts aren't linked automatically.

## 04 — Federated identity and trust

**Hosting tools available; management and migration planned.** The idun-pds toolkit runs an AT Protocol PDS independently. Planned Idun integration covers multiple identities under one private account, each with its own DID, handle and repository. Public metadata must not disclose shared ownership.

**Separation tested; association planned.** Provider tests cover distinct pairwise identifiers across personas and service sectors. Browser persona selection remains to be built. Association will require proof of control and a choice between private disclosure and publication. Signed-association and attestation standards still need evaluation. Sharing an owner or verification status must not publish a relationship.

## 05 — Independent pilot integrations

**Planned.** No third-party pilots are confirmed. We want small trials to test sign-in, permissions, support and accessibility with organisations.

## 06 — Sustainable operations and governance

**Planned.** Service operation, funding, licences, recovery and governance need agreed arrangements before wider use.

[Read the technical details](/technology) or [discuss a pilot](/contact).
