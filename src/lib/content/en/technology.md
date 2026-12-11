Idun uses OpenID Connect for sign-in, wallet libraries for verification and a separate toolkit for AT Protocol hosting. Association and ActivityPub account checks are planned.

## The foundations of Idun

The overview below separates each purpose from its implementation status.

<!-- component:foundations -->

Verification and shared hosting must not publish ownership links. A public DID mustn't replace a private pairwise sign-in identifier.

## Architecture

An **issuer** provides a credential about a person. A **wallet** holds it and presents it when asked. A **verifier** checks that presentation against the request and the issuers it's configured to trust.

Idun handles accounts, sign-in and permissions. The **relying party** is the service you're signing in to. AltID and the EUDI verifier run as libraries inside Idun; PDS hosting has a separate service boundary.

<!-- component:architecture -->

## Open-source projects

These repositories cover accounts, wallet verification and hosting. Public versions may lag behind the development code described here. The three core packages need clear licences; check reuse permissions before building on them.

<!-- component:repositories -->

## Continue with Idun integration

A reusable OpenID Connect client package, documentation and an operator runbook exist in the development checkout. They aren't on the public main branch yet. [Browse the published repository](https://github.com/idun-org/idun#readme) for available code.

**Registering an application.** An operator registers each approved application and its exact callback URL using local tools. Public dynamic registration and browser-based administration are disabled. Each application needs separate credentials for each environment.

**Signing in and returning to the service.** The client uses authorisation code flow with S256 PKCE, state and nonce. On return, it checks the issuer, audience, signature, expiry, state and nonce before starting a local session. The signed authorisation request is preserved through email confirmation, verification and consent.

**Permissions and claims.** Pairwise identifiers are required: unrelated service sectors receive different subjects, and distinct personas receive different subjects even at the same service. Basic sign-in returns no private account name, email or social identity. Approved applications can separately request a minimal verification status with consent. Sharing that status is disabled by default. It describes Idun's verification result; it isn't a government credential or proof of a unique person.

**Personas and associations.** The private persona data model and provider tests are in place; browser persona selection is still planned. One private account will manage independent personas and social identities without automatically revealing their relationships. Users may deliberately disclose a relationship to one authorised service or publish a verifiable relationship. Both require proof of control of the selected identities. Signed association issuance is not implemented yet.

**Linking accounts.** The test client creates a separate local profile, keyed by application, issuer and subject. It doesn't merge accounts because names or emails match. Any future link to an existing account should require proof that the person controls both accounts.

**Sessions and disconnection.** The reference client discards raw OAuth tokens after checking them and manages its own session. Disconnecting at Idun revokes stored permissions and tokens. Already issued ID tokens expire separately, and each service needs its own rules for ending local sessions.

[Contact the project](/contact) to discuss a test integration. A public SDK and self-service onboarding aren't available.

## Identity verification

**AltID — experimental.** The Danish library builds signed requests, opens the wallet on the same device and handles the return. The EUDI library checks encrypted responses and supported mdoc presentations against configured signer certificates and status requirements. We haven't completed a real wallet exchange with this version yet.

**Other EUDI Wallets — planned.** Each needs compatible credential formats, trust settings, tests and the required relying-party arrangements.

**Other national eIDs — exploratory.** Direct MitID, BankID and other national-provider integrations are not available.

The current AltID flow needs the wallet and browser on the same device. Desktop QR completion isn't implemented. The response key for an active exchange stays in the process that started it, so this version must run as one process. If it restarts, pending verifications have to start again.

## Federated identity

ActivityPub and AT Protocol let social applications work across servers, but they have different models for identity, content and delivery. They are separate from the OpenID Connect sign-in used by Idun. [Read the ActivityPub specification](https://www.w3.org/TR/activitypub/) or the [AT Protocol overview](https://atproto.com/guides/overview).

An AT Protocol DID identifies a social identity over time. Its DID document points to its current PDS. In a supported migration, the account and data move and the document is updated to point to the new host, while the DID stays the same. This is separate from sharing an association between two identities. [Read about AT Protocol accounts and migration](https://atproto.com/specs/account).

A DID doesn't prove legal identity. Moving credentials, posts and followers are separate operations and need support from the systems involved.

The idun-pds toolkit runs the official upstream PDS image independently of the hosted Idun account service. Planned self-service integration will manage multiple identities, each with its own DID, handle and repository. Private ownership links must stay out of public metadata, and identities must remain portable to other providers.

## Technical documentation

These early notes contain proposed credentials, architecture and recovery scenarios. Use this page and the [roadmap](/roadmap) for implementation status.

- [Layered architecture notes](/stack)
- [Example identity flows](/flow)
- [Credential proposals](/credentials)
- [Resilience scenarios](/resilience)
- [Standards index](/standards)
- [Open technical questions](/open)
- [Current development roadmap](/roadmap)

For the underlying specifications, see [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html), the [EUDI Architecture and Reference Framework](https://eudi.dev/latest/) and [official AltID integration guidance](https://www.digitaliser.dk/altid/vejledninger-altid). These specifications don't certify Idun's implementation.
