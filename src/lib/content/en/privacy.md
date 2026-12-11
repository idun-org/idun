This page describes how the early version of Idun handles information. A legal privacy notice covering the operator, lawful bases, retention and rights procedures is still needed before wider public use.

## Signing in, verification and association

**Signing in** proves account control. **Identity verification** checks evidence from a supported wallet. **Identity association** lets you disclose that selected accounts belong to you, after proving control of them. Association doesn't prove legal identity or that you have only one account.

Browser persona selection and signed association issuance are still planned. Sharing an account, verification result or PDS must not publish a relationship between identities.

## Separate by default, connected by choice

Unrelated service sectors receive different pairwise identifiers. Services in the same sector can receive the same one. Different identifiers prevent matching through a shared sign-in ID, but don't prevent tracking through browser fingerprints, network timing or information you publish.

Planned association controls will let you share a connection with one authorised service or make it public. Withdrawing permission stops future sharing; copies of a relationship already shared or published may remain elsewhere.

## Portable social identities

An AT Protocol DID is a lasting public identifier. Its PDS hosts the account and data. A supported move to another PDS can preserve the DID, so the identity stays recognisable.

Idun's planned hosting management must keep private ownership and sibling identities out of public metadata. Sharing a host shows that accounts use the same provider, not that they have the same owner. Self-service management and migration through Idun are still planned.

## What Idun receives

The account system handles your email address, profile details, password credentials if used, and session information. Idun also knows which registered application asks you to sign in and which account grants permission.

The current AltID process briefly requests a full name to check an identity presentation linked to its holder. It discards the name before saving the result. It doesn't request or store a CPR number or save the raw wallet presentation. General age-only checks and a choice of individual attributes aren't available.

## What Idun stores

Idun keeps account, session, application, permission and OAuth-token records. Verification adds the provider, credential type, test or production environment, verification and expiry times, and a description of the check. Separate transaction records track the exchange and prevent a response being used twice.

Identity status lasts up to 24 hours, or less if the credential expires sooner. Cleanup tools remove expired identity records after a further 30 days. Retention rules for other account data, logs and backups still need to be settled.

## What a connected service receives

Ordinary sign-in shares a pairwise identifier. It doesn't share your private account ID, name, email, other social identities or precise verification times. The persona model is tested to keep two personas distinct even on one service; browser persona selection isn't implemented yet.

Approved first-party applications can request a minimal verification result with consent, when claim sharing is enabled. Sharing is disabled by default. These claims describe Idun's check, rather than passing on a government credential. Posts, contacts and activity aren't automatically shared between services.

A service sets its own profile rules. It may allow a pseudonym, but that doesn't make you anonymous to Idun, the wallet issuer or the service.

## Disconnecting and recovering access

Disconnecting an application revokes its permissions and stored access tokens at Idun. An issued ID token remains valid until expiry. The service may also keep its own session and records.

Password recovery and email-link sign-in depend on access to your account email and working email delivery. A national identity credential can't currently recover an Idun account. [Read the recovery FAQ](/faq#what-happens-if-i-lose-access-to-my-account).
