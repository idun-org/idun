We're building Idun so you can keep digital identities separate, connect them when you choose and take a social identity with you when you change hosts. **Continue with Idun** is the familiar sign-in part of that work. Behind it are five mechanisms with different jobs.

This page explains why we think that work matters, how the parts fit together and what still needs to be worked out. We'd like it to be useful whether you run a community, write software, work in public policy or simply want to know who you're relying on when you sign in.

## A short summary

Idun brings together **pairwise identifiers** to prevent correlation through a shared account ID, **identity verification** to establish that an account belongs to a real person, **identity association** to let people connect identities by choice, an **AT Protocol DID** for a persistent, portable social identity, and a **PDS** to host that identity and its data.

These mechanisms work together without making one a condition for another. Verification doesn't publish your other identities. Hosting identities together doesn't make their relationship public. Connecting identities is a separate, deliberate choice.

The account provider and AltID adapter exist in the development code, alongside early PDS hosting tools and a tested foundation for persona separation. We still need a real AltID wallet exchange, browser persona selection, association controls and self-service PDS management. Funding, governance and reliable operation also need to be settled before wider use.

## 01 — The infrastructure of digital identity

Think about the last time you signed in to a community, renewed a membership or returned to a newspaper's website. The sign-in probably took only a moment. Behind it, someone had to recognise your account, protect access to it and give you a way back if you forgot your password.

For the organisation, that work carries on long after the website launches. A publication may make its own editorial choices yet rely on another company to recognise its readers. An association may ask members to manage another password. A community may want to limit abuse while letting people use a pseudonym. Each needs a way to handle accounts that fits the people it serves.

Keeping separate accounts can make sense. It can also leave people managing repeated registrations, passwords and recovery emails. A shared sign-in can make things easier, but it means relying on the provider behind it. The provider's rules, business model and ability to stay online then matter to every connected service.

We think there should be more choice about that relationship. A small organisation should be able to offer a shared sign-in without having to bring its members into a large platform's wider business. It should be able to understand the arrangement and explain it to the people using its service.

Keeping identities apart matters just as much as making sign-in easier. You might want a professional profile to be recognisable across services while keeping a personal community account separate. You should be able to make either choice without the system deciding for you.

Idun would still be a dependency. Running it well means being open about who is responsible, what information passes through it and what happens when something goes wrong. It also means thinking about how a service could leave. Source code and standards help, but people need documentation, support and a workable plan too.

The aim is straightforward: make it easier for independent services to look after access, while giving people a clearer view of their accounts and information. That will take careful day-to-day work as well as a good first sign-in screen.

## 02 — The European opportunity

For us, European digital independence means having useful choices and the ability to act on them. That includes the skills to run services, access to technology we can understand and organisations we can hold to account. Hosting something in Europe is only one part of that.

There is already substantial work to build on. National identity systems and wallets have their own roles, and the European Digital Identity Wallet framework sets out a common basis for wallets, credentials and relying parties. Its Architecture and Reference Framework describes those roles and how trust is established. [Read the EUDI Architecture and Reference Framework](https://eudi.dev/latest/).

Idun could help bring relevant identity evidence into smaller, independent services. A service might need to check one condition about someone without keeping a full identity document. Our aim is to make that interaction understandable for the person and manageable for the organisation asking.

Idun won't issue a government identity or replace a national electronic identity or wallet. It would receive evidence, check it and share an allowed result with a connected service. The person should be able to understand who is asking, what is being checked and what the service will receive.

Our first national integration uses Danish AltID. The official guidance explains how organisations can receive credentials and the registration requirements for requesting identity information. We still need to complete the real wallet flow and confirm the operational requirements for this implementation. [Read the Danish Agency for Digital Government's AltID guidance](https://www.digitaliser.dk/altid/vejledninger-altid).

Support elsewhere in Europe will come one integration at a time. Each wallet needs compatible formats, the right certificates and trust settings, testing and attention to who can actually use it. We want the website to show that progress clearly rather than suggest that one adapter already supports every European identity system.

## 03 — Trust without surveillance

A community might need to know that someone has completed an identity check. An event might need evidence of an age requirement. Those needs don't automatically explain why either service should receive a full name, address and date of birth. The first question should be what the service actually needs to know.

Signing in shows control of an account. Identity verification checks evidence about the person behind it. Identity association shows that you control selected digital identities and have chosen to connect them. A public profile is what other people see. None of these should automatically disclose the others.

For example, someone could use a pseudonym in a community while the community receives a limited verification result. That wouldn't make the person anonymous to everyone. The sign-in provider may still hold account information, the service may recognise return visits, and records of the exchange may reveal a connection. People need to know those limits before deciding to take part.

Asking for less information is only the start. We also need to consider what is processed temporarily, what is saved, who can see it and when it's deleted. Selective disclosure means presenting chosen attributes rather than a whole credential. Whether that is possible, and how much it reveals, depends on the wallet, credential format and request.

The current AltID process briefly requests a full name in a presentation linked to its holder. It checks the presentation and discards the name before saving a limited verification record. It doesn't yet offer a general set of age, membership or qualification checks. The [privacy page](/privacy) goes through what the current version receives, keeps and shares.

We also need to ask who verification might leave out. Some people won't have a compatible wallet or device. Others may struggle with email access or feel uncomfortable using an identity system. Making verification an unnecessary condition of participation would make a service harder to use for those people. Appropriate alternatives and clear explanations belong in the work from the beginning.

An identity check won't resolve every problem in a community, either. Moderation, appeals and fair rules still matter. A validated presentation doesn't prove that an account is unique, that its holder will behave well or that every later action belongs to the same person. We need to describe what was checked without asking the result to mean more than it does.

## 04 — From platforms to protocols

Most of us are used to accounts that belong to a particular service. Open protocols make other arrangements possible: independent applications can exchange information using agreed formats and rules. That creates room for services to work together while being run by different organisations.

ActivityPub is one example. It defines ways for social applications to exchange activities and deliver content between servers. It doesn't provide a common verified-person credential or make every account portable on its own. [Read the W3C ActivityPub specification](https://www.w3.org/TR/activitypub/).

AT Protocol gives each social identity a lasting decentralised identifier, or DID. A Personal Data Server hosts the account, its signed repository and files. During a supported move to another PDS, the DID stays the same while its document is updated to point to the new host. Keeping the identifier separate from its host makes that continuity possible. [Read the AT Protocol overview](https://atproto.com/guides/overview).

Association serves a different purpose. You might choose to show that a social profile and an account on another service are both yours. The planned controls will require proof of control of each selected identity, then let you share the relationship with one authorised service or make it public. Neither owning the same accounts nor verifying your identity will publish that relationship on your behalf.

There are also different kinds of portability. Proving control of an identifier doesn't restore a lost archive. Taking a credential elsewhere doesn't move posts or followers. A bridge between networks may not preserve every permission or moderation decision. Each part needs its own support, and people need to know what they can actually take with them.

Idun doesn't yet create a common identity across ActivityPub and AT Protocol, publish a federated trust standard or synchronise social data. The older technical notes describe ideas in these areas. Useful next steps could include a documented attestation format and a small integration with one service, so we can test the assumptions before building on them.

## 05 — The Idun project

Continue with Idun is the entry point we want people to recognise. You'd choose it on a participating service, sign in, complete verification if the service requires it and review the requested information before returning. The service would still have its own relationship with you, including its own account rules and signed-in session.

Five mechanisms form the foundation of the project:

<!-- component:foundations -->

Pairwise identifiers and association serve different choices. Pairwise identifiers stop unrelated service sectors being given a common account identifier. Association lets a person deliberately disclose that selected identities belong together. Pairwise identifiers don't prevent other forms of tracking, and a public DID remains recognisable wherever it is used.

The code keeps account access and wallet verification separate. The main Idun application handles accounts, sign-in, permissions and connected applications. The AltID library handles Danish presentation requirements and opening the wallet. The EUDI verifier library provides the code for receiving and checking supported credential presentations.

For sign-in between Idun and a service, we use OpenID Connect. It defines an identity layer on OAuth 2.0, including claims about an authenticated account. The wallet presentation is a separate exchange. Following a standard gives us common interfaces to work with; the implementation still needs testing and review. [Read OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html).

In the current version, an operator registers each approved application. Clients use authorisation code flow with PKCE and exact registered callbacks. Unrelated service sectors receive different pairwise identifiers; clients sharing a sector can receive the same identifier. The persona foundation also separates identifiers for different personas, with browser selection still to be built. Ordinary sign-in shares no private account name, email or social identity. Sharing identity claims has extra configuration controls and is restricted to approved first-party applications. Public registration and an Idun SDK aren't available yet.

The account screen also lets you see and disconnect applications. Disconnecting revokes the stored permissions and tokens at Idun. It doesn't delete information a service already has or necessarily end its local session straight away. That difference is important when someone wants to stop using a service, so it needs to be explained alongside the control itself.

PDS hosting is a core part of Idun. The idun-pds repository provides early tools for running the official upstream Personal Data Server, independently of the hosted Idun account service. We're working towards managing several independent social identities from one private account, each with its own DID, handle and repository. Self-service management is still planned, and identities must remain able to move to another host without publishing private ownership links.

The diagram below shows the account, verification and hosting responsibilities, with voluntary association kept separate. Government-issued evidence, Idun's verification result and a service's decision about access remain different things. The [technology page](/technology) has more detail, links to the repositories and a guide to what is ready to try.

<!-- component:architecture -->

## 06 — Ownership and sustainability

When people use one account to reach several services, the organisation looking after it takes on a lasting responsibility. People need help when they lose access. Services need to know when policies change. Everyone involved needs a way to raise questions and get an answer.

Idun is a project from Workshop Europa. A separate membership body, foundation, funding commitment or formal shared governance process hasn't been confirmed. We need to work out those arrangements and explain them clearly as they take shape, so people can judge whether the organisation is one they want to rely on.

A governance model needs to cover ordinary decisions as well as exceptional ones. Who admits a new service? Who can change the verification policy? How are complaints and conflicts of interest handled? What happens during an incident? Publishing the answers, and explaining how they can be challenged, would help make the [principles](/principles) useful in practice.

Funding also needs a long-term answer. Development, maintenance, support and recovery all cost money. Grants, institutional support, service contributions or paid operational work could be options, but no model should be described as settled before it is. We also need to consider whether small organisations can afford to take part and whether funding gives anyone influence over decisions.

On the technical side, reliable operation takes backups, recovery procedures, key management and monitoring. The current wallet verifier keeps the response key for an active exchange in one process. If that process restarts, the person has to restart verification. Wider use needs a tested operational plan and appropriate independent review.

Leaving or replacing a provider takes planning too. Source code and standards can help others carry on the work, but they don't automatically move accounts, keys or permissions. Clear licences, documentation and migration procedures are needed. So is an explanation for people about what happens to their access if the hosted service closes.

These questions are part of building Idun, alongside the sign-in and verification code. We want organisations considering it to be able to see the current dependencies and unfinished work, and help decide how the service should be run.

## 07 — Building an ecosystem

The next step is to try a small integration that everyone involved can understand. A service should be able to see exactly what information it receives and decide whether that fits its community. A person should be able to follow the request, say no and find help when something goes wrong.

There are already reference integrations in the development code, including a reusable client package and separate test routes. These help us develop the flow; they don't mean a public pilot programme is running or that independent organisations have adopted Idun. We'd agree a pilot's scope and responsibilities with a partner before announcing it.

A useful trial would follow the whole experience: creating an account, receiving an email, returning from the wallet, reviewing permissions and disconnecting later. It should look at who gets stuck, who can't take part and where support is needed. It should also ask whether the service really needs every piece of information it requests.

There are several ways to help. Developers can review the code, improve documentation and build test integrations. Researchers can examine privacy assumptions. Community organisations can explain needs a technical team might miss. Public institutions can help clarify registration and trust requirements. We need those perspectives while there is still room to change the design.

Taking part can mean different things. You might support the vision without promising money or an integration. You might try one use case as a pilot partner, or help with ongoing development, research, financing or governance. We'd agree how to describe your involvement before publishing it.

We hope Idun can become a dependable part of an independent internet. For now, the work is concrete: complete the wallet exchange, improve the account journey, work out how to run it responsibly and invite people to test what we've built. [See the ways to take part](/supporters) or [get in touch](/contact) if you'd like to help.

## Research and references

These sources explain the standards and European identity framework behind the project. The descriptions of Idun's own features come from its code and documentation; they don't imply certification by the organisations below.

- [European Commission: European Digital Identity Wallet](https://ec.europa.eu/digital-building-blocks/sites/display/EUDIGITALIDENTITYWALLET/)
- [EUDI Wallet Architecture and Reference Framework](https://eudi.dev/latest/)
- [Regulation (EU) 2024/1183 — European Digital Identity Framework](https://eur-lex.europa.eu/eli/reg/2024/1183/oj/eng)
- [Danish Agency for Digital Government: AltID integration guidance](https://www.digitaliser.dk/altid/vejledninger-altid)
- [OpenID Foundation: OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html)
- [W3C: ActivityPub](https://www.w3.org/TR/activitypub/)
- [AT Protocol: protocol overview](https://atproto.com/guides/overview)
- [Idun source and implementation notes](https://github.com/idun-org/idun)
