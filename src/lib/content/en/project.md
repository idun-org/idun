Idun is a project to build open digital identity services for independent websites and social platforms. We're working on sign-in, wallet verification and portable social identities, so people and organisations have more choice about who they rely on.

The account provider, AltID adapter and early PDS hosting tools exist. Wallet testing, browser persona selection, identity association and self-service PDS management still need work. Funding and governance also need to be settled before wider use.

## 01 — The infrastructure of digital identity

A publication needs to recognise returning readers. An association needs a members' area. A community needs to handle abuse while allowing people to use a pseudonym. Each needs accounts, sign-in and a way to help people who lose access.

Building that separately takes time and money. Using a shared sign-in provider saves some of that work, but ties the service to the provider's rules and business model.

Idun is intended to give smaller services another option. They would share sign-in while keeping their own membership, moderation and access rules. People could keep a community identity separate from a professional profile, or choose to show that both are theirs.

Idun would still be a dependency. Services need to know who runs it, what information passes through it and how to leave.

## 02 — The European opportunity

European identity wallets could let a small service check identity evidence without collecting a copy of someone's identity document. The [EUDI Architecture and Reference Framework](https://eudi.dev/latest/) describes the wallet, issuer and verifier roles.

Idun would check evidence from a wallet and share a permitted result with a service. It won't issue a government identity or replace a national electronic identity system.

Our first integration uses Danish AltID. It still needs a real wallet exchange and confirmation of the operational requirements in the [official AltID guidance](https://www.digitaliser.dk/altid/vejledninger-altid). Other wallets will need separate integrations, trust settings and tests.

## 03 — Privacy and verification

A community may need an identity check without needing a public legal name. An event may need an age check without needing a date of birth. Each request should start with the information the service actually needs.

Signing in, verifying identity and associating accounts do different jobs. Signing in proves account control. Verification checks identity evidence. Association lets you disclose that selected accounts are yours. Verification and shared hosting must not publish that relationship.

The current AltID process briefly requests a full name, checks the presentation and discards the name before saving a limited verification record. General age, membership and qualification checks aren't available. The [privacy page](/privacy) explains what Idun receives, stores and shares.

Some people won't have a compatible wallet or device. Services need alternatives where verification would exclude them. An identity check also doesn't prove that an account is unique or replace moderation and appeals.

## 04 — From platforms to protocols

Open protocols let independently run social applications exchange information. [ActivityPub](https://www.w3.org/TR/activitypub/) handles activities and delivery between servers. It doesn't by itself provide a verified-person credential or make every account portable.

[AT Protocol](https://atproto.com/guides/overview) gives a social identity a lasting identifier, its DID. A Personal Data Server hosts the account, repository and files. A supported move to another PDS can preserve the DID.

Portability and association are separate. Moving a social identity keeps it recognisable; association shows that two selected accounts belong to the same person. Idun's planned association controls will require proof of control of each account and a choice about who can see the connection.

Idun doesn't yet connect ActivityPub and AT Protocol identities, synchronise social data or publish a federated trust standard. Moving posts, followers and permissions between networks needs support from the systems involved.

## 05 — The Idun project

These five foundations describe what we're building:

<!-- component:foundations -->

**Continue with Idun** is the sign-in part. On a participating service, you would choose Idun, sign in, complete verification if required and review what the service is asking to receive.

The account provider uses OpenID Connect. Unrelated service sectors receive different pairwise identifiers; services in the same sector can share one. Ordinary sign-in doesn't share your private account name, email or social identities. The persona model is tested; choosing personas in the browser is still planned.

Wallet verification uses the AltID and EUDI verifier libraries. PDS hosting uses a separate toolkit. The diagram shows those responsibilities.

<!-- component:architecture -->

The [technology page](/technology) covers application registration, permissions, sessions, repositories and current limitations.

## 06 — Ownership and sustainability

Idun is a project from [Workshop Europa](https://workshopeuropa.org). A separate governance body, funding commitment and long-term financing model haven't been confirmed.

Before wider use, we need to identify the service operator and agree who admits applications, changes verification policies, handles complaints and responds to incidents. Those responsibilities belong in published terms and policies.

Maintenance, support and recovery need funding after development. Grants, institutional contributions and paid operational work are possible options. The model should explain how small organisations can take part and whether funding gives anyone influence over decisions.

Reliable operation also needs backups, recovery procedures, key management and monitoring. The current wallet verifier keeps active response keys in one process; a restart means starting pending verifications again.

Source code and standards can help someone else run a service, but they don't automatically move accounts or permissions. Core licences, migration procedures and a closure plan remain open. [Read about governance](/governance).

## 07 — Pilot integrations

We want to test Idun with a small number of independent services. Reference integrations and a reusable client package exist in the development code; no third-party pilots are confirmed.

A pilot would cover account creation, email delivery, wallet return, permissions and disconnection. We'd agree what to test, what information to share and who provides support before starting.

Developers can review code and build test integrations. Community organisations can help test access, permissions and recovery. Researchers can examine privacy and accessibility. You can also support the idea without promising funding or an integration.

[See how to take part](/supporters) or [contact the project](/contact).

## Research and references

These sources describe the standards behind Idun. They don't certify its implementation.

- [European Commission: European Digital Identity Wallet](https://ec.europa.eu/digital-building-blocks/sites/display/EUDIGITALIDENTITYWALLET/)
- [EUDI Wallet Architecture and Reference Framework](https://eudi.dev/latest/)
- [Regulation (EU) 2024/1183 — European Digital Identity Framework](https://eur-lex.europa.eu/eli/reg/2024/1183/oj/eng)
- [Danish Agency for Digital Government: AltID integration guidance](https://www.digitaliser.dk/altid/vejledninger-altid)
- [OpenID Foundation: OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html)
- [W3C: ActivityPub](https://www.w3.org/TR/activitypub/)
- [AT Protocol: protocol overview](https://atproto.com/guides/overview)
- [Idun source and implementation notes](https://github.com/idun-org/idun)
