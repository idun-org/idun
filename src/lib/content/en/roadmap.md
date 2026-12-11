We're building the five mechanisms behind Idun: pairwise identifiers, identity verification, voluntary identity association, AT Protocol DIDs and PDS hosting. Here's where that work stands and what comes next. These phases don't have promised dates. An experimental feature has code to try, but still needs testing before people can rely on it.

## 01 — Wallet identity verification

**Experimental.** The EUDI verifier and Danish AltID adapter are built, with tests using synthetic credentials. We still need to complete a real AltID exchange, confirm the certificates we should trust and test the flow on real devices. Support for other European wallets comes later.

## 02 — Continue with Idun

**Experimental.** The early version includes accounts, email verification, password and email-link sign-in, password recovery, consent and connected applications. It also has an OpenID Connect provider. There's still testing and operational work to do before wider use.

## 03 — Multiple independent services

**In development.** A reusable client package and separate test routes exist for Idun, Indlæg and Vionio. These let us work on integrations; they aren't a public network of connected services. Existing accounts aren't linked automatically.

## 04 — Federated identity and trust

**Planned integration, with hosting tools available.** PDS hosting is fundamental to Idun. The separate idun-pds toolkit already helps run an AT Protocol PDS independently. We will add management of multiple independent identities under one private account, each with its own DID, handle and repository, while preserving migration to other providers. Shared ownership must not appear in public metadata.

**Identity separation and voluntary association.** Authentication, human verification and identity association are independent. The private persona model and native provider tests cover distinct pairwise subjects for multiple personas and service sectors. Browser persona selection remains to be built. We will investigate existing signed-association and attestation standards, prove control of each selected account and support unassociated, privately associated and deliberately public relationships. No relationship will be published simply because identities share an owner or verification status.

## 05 — Independent pilot integrations

**Planned.** We'd like to work with organisations on small, agreed trials. No third-party pilots are confirmed yet. This work will also help us understand support needs, accessibility and which information services should be able to request.

## 06 — Sustainable operations and governance

**Planned.** We need clear arrangements for who runs Idun, how it's funded, source licences, account recovery and long-term governance. Those decisions need to be in place alongside a dependable service.

[See how Idun works](/technology) or [talk to us about taking part](/contact).
