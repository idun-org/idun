Idun brings together identity verification, identity separation, identity association, AT Protocol identity and ActivityPub identity. The aim is to give people more control over their identities across independent social platforms.

## The foundations of Idun

Identity separation uses pairwise identifiers. Association connects accounts only when you choose. AT Protocol identity combines a lasting DID with PDS hosting. ActivityPub identity extends the planned association work to accounts across the Fediverse.

<!-- component:foundations -->

Verification, association and hosting are independent choices. Sharing a private Idun account, a verification result or a PDS must not automatically reveal that identities have the same owner. A pairwise sign-in identifier must never be replaced with a public DID as a shortcut.

## Architecture

An **issuer** provides a credential about a person. A **wallet** holds it and presents it when asked. A **verifier** checks that presentation against the request and the issuers it's configured to trust.

Idun looks after accounts, sign-in and permissions. A **relying party** is the service you're signing in to. The code follows that same division: Idun uses the AltID library, which uses the EUDI verifier library. The two libraries run inside the application; they aren't separate hosted services. PDS hosting is another core responsibility, with its own code and service boundary. The association layer will connect only the identities a person has chosen to disclose.

<!-- component:architecture -->

## Open-source projects

The repositories below provide the account provider, wallet verification and PDS hosting parts of this design. Signed identity association is still planned. The public versions may be behind the development code described here. The three core packages still need clear licences, so check reuse permissions before building on them.

<!-- component:repositories -->

## Continue with Idun integration

The early account provider uses OpenID Connect. There's a reusable client package inside the Idun repository, with documentation and an operator runbook in the development checkout. Those additions aren't on the public main branch yet. You can [browse the published repository](https://github.com/idun-org/idun#readme) to see what's available now.

**Registering an application.** An operator registers each approved application and its exact callback URL using local tools. Public dynamic registration and browser-based administration are disabled. Each application needs separate credentials for each environment.

**Signing in and returning to the service.** The client uses authorisation code flow with S256 PKCE, state and nonce. On return, it checks the issuer, audience, signature, expiry, state and nonce before starting a local session. The signed authorisation request is preserved through email confirmation, verification and consent.

**Permissions and claims.** Pairwise identifiers are required: unrelated service sectors receive different subjects, and distinct personas receive different subjects even at the same service. Basic sign-in returns no private account name, email or social identity. Approved applications can separately request a minimal verification status with consent. Sharing that status is disabled by default. It describes Idun's verification result; it isn't a government credential or proof of a unique person.

**Personas and associations.** The private persona data model and provider tests are in place; browser persona selection is still planned. One private account will manage independent personas and social identities without automatically revealing their relationships. Users may deliberately disclose a relationship to one authorised service or publish a verifiable relationship. Both require proof of control of the selected identities. Signed association issuance is not implemented yet.

**Linking accounts.** The test client creates a separate local profile, keyed by application, issuer and subject. It doesn't merge accounts because names or emails match. Any future link to an existing account should require proof that the person controls both accounts.

**Sessions and disconnection.** The reference client discards raw OAuth tokens after checking them and manages its own session. Disconnecting at Idun revokes stored permissions and tokens. Already issued ID tokens expire separately, and each service needs its own rules for ending local sessions.

If you'd like to try an integration, [get in touch](/contact) about the test environment and package documentation. There isn't a public Idun SDK or self-service onboarding process yet.

## Identity verification

**AltID — experimental.** The Danish library builds signed requests, opens the wallet on the same device and handles the return. The EUDI library checks encrypted responses and supported mdoc presentations against configured signer certificates and status requirements. We haven't completed a real wallet exchange with this version yet.

**Other EUDI Wallets — planned.** The verifier gives us code to build on. Each new wallet still needs compatible credential formats, the right trust settings, tests and the required relying-party arrangements.

**Other national eIDs — exploratory.** There are no direct MitID, BankID or other national-provider integrations in the current Idun sign-in flow. The early architecture notes describe possibilities rather than supported systems.

The current AltID flow needs the wallet and browser on the same device. Desktop QR completion isn't implemented. The response key for an active exchange stays in the process that started it, so this version must run as one process. If it restarts, pending verifications have to start again.

## Federated identity

ActivityPub and AT Protocol let social applications work across servers, but they have different models for identity, content and delivery. They are separate from the OpenID Connect sign-in used by Idun. [Read the ActivityPub specification](https://www.w3.org/TR/activitypub/) or the [AT Protocol overview](https://atproto.com/guides/overview).

An AT Protocol DID identifies a social identity over time. Its DID document points to its current PDS. In a supported migration, the account and data move and the document is updated to point to the new host, while the DID stays the same. This is separate from sharing an association between two identities. [Read about AT Protocol accounts and migration](https://atproto.com/specs/account).

A decentralised identifier doesn't prove a legal identity on its own. Taking a credential to another service doesn't move your posts or followers. Each kind of portability needs its own support, and a connection between protocols needs to handle those differences.

PDS hosting is a fundamental capability of Idun. The separate idun-pds repository provides early tools for running the official upstream Personal Data Server image without the hosted Idun account service. Self-service integration remains planned: one private account should manage multiple independent AT identities, each with its own DID, handle and repository. Private ownership and sibling relationships must stay out of public protocol metadata. Identities must remain portable to other PDS providers.

## Technical documentation

The earlier design notes are kept below. They include proposed credentials, architecture and recovery scenarios that haven't been built. Start with this page and the [roadmap](/roadmap) if you need to know what works today.

- [Layered architecture notes](/stack)
- [Example identity flows](/flow)
- [Credential proposals](/credentials)
- [Resilience scenarios](/resilience)
- [Standards index](/standards)
- [Open technical questions](/open)
- [Current development roadmap](/roadmap)

For the underlying specifications, see [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html), the [EUDI Architecture and Reference Framework](https://eudi.dev/latest/) and [official AltID integration guidance](https://www.digitaliser.dk/altid/vejledninger-altid). Using these standards doesn't, by itself, mean Idun is certified or ready for production.
