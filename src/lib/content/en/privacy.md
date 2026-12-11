You decide which identities stay separate and which you want to connect. Idun uses five mechanisms to support that choice: pairwise identifiers, identity verification, identity association, an AT Protocol DID and PDS hosting.

This page explains how the current early version handles information. A separate legal privacy notice, including the operator's details, lawful bases, retention and rights procedures, is still needed before wider public use.

## Signing in, verification and association

When you **sign in**, you prove account control. **Human identity verification** checks evidence from a supported wallet. **Identity association** deliberately discloses that you control selected digital identities. An account-control association is not proof of legal identity or unique personhood. Browser persona selection and signed association issuance are still planned.

A community could allow a pseudonym while asking for a verification result. That wouldn't make you anonymous to everyone involved: Idun, the wallet issuer and the community may each handle information about you.

## Separate by default, connected by choice

Pairwise identifiers prevent unrelated service sectors being given a shared account ID. Identity verification checks evidence about the person behind an account. Neither should disclose that you also control another identity.

The planned association controls will let you prove control of selected identities and choose whether to share their relationship with one authorised service or publish it. Keeping several identities in a private account inventory won't create a public association. Withdrawing permission stops future sharing, but a relationship already shared or published may remain in other people's records.

## A portable identity still has a public identity

An AT Protocol DID gives a social identity a lasting identifier, and a PDS hosts its account and data. A supported move to another PDS can preserve the DID. Portability doesn't make that public identity unrecognisable: using the same DID across services lets people recognise it.

Idun's planned hosting management must keep the private owner and any sibling identities out of public metadata. Sharing a host shows that accounts use the same provider; it doesn't prove they have the same owner. Idun's self-service management and migration tools are still planned. [Read about the five mechanisms](/technology#the-foundations-of-idun).

## What Idun receives

The account system handles your email address, profile details, password credentials if you use a password, and session information. When you connect an application, Idun also knows which service is asking for access and which account gives permission.

The current AltID process briefly requests a full name as part of checking an identity presentation linked to its holder. It checks the name, then discards it before saving the result. It doesn't request or store a CPR number, and it doesn't save the raw wallet presentation. This process doesn't yet offer general age-only checks or a choice of individual attributes to verify.

## What Idun stores

Idun keeps the records needed for accounts, sign-in sessions, registered applications, permissions and OAuth tokens. Verification adds a limited record: the provider, credential type, test or production environment, verification and expiry times, and a description of the check. Separate transaction records help track the exchange and prevent a response being used twice.

In the current version, identity status lasts up to 24 hours, or less if the credential expires sooner. Cleanup tools remove expired identity records after a further 30 days. We still need to settle the wider rules for keeping account data, logs and backups.

## What a connected service receives

Ordinary sign-in supplies a pairwise identifier, with different subjects for unrelated service sectors. It doesn't supply the private account ID, name, email, other social identities or precise verification times. Services sharing a sector can share the same subject. The persona foundation is tested to keep two personas distinct even on one service; choosing personas in the browser still needs implementation. Pairwise identifiers do not prevent correlation through network timing, browser fingerprints or information you choose to publish.

Identity claims describe a presentation that Idun has checked; they aren't copies of your government credential. Sharing those claims is disabled by default and limited to approved first-party applications when enabled. Your posts, contacts and activity aren't automatically shared between services.

## Tracking and the limits of separation

Different account identifiers don't prevent every kind of tracking. Services may still be able to recognise you through information you publish, browser fingerprints, network timing or their own tracking tools. Ordinary Idun sign-in doesn't send your name or email to them. Idun also sees which registered application asks you to sign in.

We want to reduce how much information these exchanges reveal. The current service doesn't provide complete anonymity or make accounts impossible to link.

## Disconnecting and recovering access

You can disconnect applications from your Idun account. This revokes their permissions and the stored access tokens at Idun. An ID token already issued stays valid until it expires, and a service may keep its own signed-in session and records.

Password recovery and email-link sign-in depend on access to your account email and working email delivery. A national identity credential can't currently recover an Idun account for you. [Read more in the FAQ](/faq).
