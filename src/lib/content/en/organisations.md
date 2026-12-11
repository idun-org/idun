If you run a publication, association or online community, you already have enough to look after. We're building Idun to give independent services a shared way to handle sign-in and, when needed, identity verification.

## Keep your service independent

Your publication keeps its editorial choices. Your association keeps its membership rules. Your community keeps its moderation and appeals process. Continue with Idun would help people sign in, while you continue to run the service they came to use.

The early account provider uses OpenID Connect. There's a reusable client package and test integrations in the code. Application registration is handled by an operator for now; we don't yet offer a public registration dashboard or general production onboarding.

## Separation, verification and association do different jobs

Pairwise identifiers let people return to your service without giving unrelated services a common account ID. Identity verification can separately establish that an account belongs to a real person. Association will let someone deliberately show that selected digital identities belong together, after proving control of them.

These aren't levels of disclosure to work through. Receiving a verification result won't reveal someone's other identities. Hosting their social account won't make an association public. Services sharing a sign-in sector can receive the same pairwise identifier, so sector choices need care when registering an application.

AT Protocol DIDs and PDS hosting cover continuity and data hosting. The DID identifies a social identity; its PDS hosts the account and data. PDS hosting is fundamental to Idun, with self-service integration still planned. [Read about all five mechanisms](/technology#the-foundations-of-idun).

## Ask for less, with a clearer purpose

If you need to verify someone's identity, start with the reason. What do you need to know, and what can you leave out? Explain that to the person before asking them to share anything.

Idun aims to make wallet verification easier to integrate and to limit the information your service receives. In the current version, sharing identity claims is disabled by default and limited to approved first-party applications when enabled. Verification doesn't prove that an account is unique, and it won't replace your own moderation or support work.

## Try it with a real use case

A publication might want readers to sign in and return to their subscriptions. An association might need access to a members' area. A software team might want to test the account provider with a small application. Each is a useful starting point for a conversation.

Before a pilot, we'd need to agree what to test, what information to share, how existing accounts are linked and who helps when something goes wrong. Existing accounts mustn't be linked just because a name or email address matches.

## Become a pilot partner

We'd like to hear from organisations willing to try a small, clearly defined integration. Your experience could help us improve the sign-in journey, understand accessibility needs and decide what support a shared service should provide.

[Read the technical details](/technology), [see the ways to take part](/supporters) or [get in touch](/contact). Talking about a pilot doesn't commit you to adopting or funding Idun.
