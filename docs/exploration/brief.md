> Historical source brief. The accepted [user-controlled identity architecture](../architecture.md) supersedes any hierarchical disclosure or automatic identity-association proposals here. This source is retained for provenance, not as the current implementation specification.

# Idun.org — Website content and information architecture

## Objective

Develop idun.org into the public-facing home of the Idun project and establish a compelling case for **Continue with Idun** as an independent European authentication and identity infrastructure.

Use https://om.theta.dk as a reference for its information architecture, editorial approach, project description and ability to establish institutional credibility.

Idun should feel like a serious digital infrastructure initiative rather than a commercial authentication SaaS product or a purely technical open-source project.

The website should communicate both the societal ambition and the concrete technology being developed.

## 1. Positioning

Idun is an initiative to build open, independent and privacy-preserving digital identity infrastructure.

It brings together three developments:

- European digital sovereignty and independence from dominant technology platforms.
- Trusted identity verification through national electronic identities and European Digital Identity Wallets.
- An increasingly interoperable internet based on open standards such as ActivityPub and AT Protocol.

The most tangible expression of the project is **Continue with Idun**: a familiar, accessible way to authenticate with independent digital services and, where necessary, establish trust through verified identity.

Idun is not intended to replace national electronic identities or government-issued identity wallets. It aims to make trusted identity more accessible and useful across independent digital services.

### Primary messaging

**Open identity for an independent internet.**

Idun is building shared European infrastructure for digital identity, trust and interoperability. Open source, privacy-preserving and designed to give people greater control over their digital identities.

### Supporting messages

- Your digital identity should belong to you.
- Trust without surveillance.
- Identity beyond platforms.
- One identity. Independent services.
- Open technology for a more independent internet.
- Prove what is necessary. Share no more than you need to.

Use these messages selectively throughout the website. Avoid excessive repetition and generic marketing language.

## 2. Information architecture

Create the following pages:

| Route | Page |
|---|---|
| `/` | Homepage |
| `/project` | Project description |
| `/principles` | Founding principles |
| `/individuals` | Idun for individuals |
| `/organisations` | Idun for organisations and services |
| `/technology` | Technology and open-source projects |
| `/privacy` | Privacy and identity verification |
| `/governance` | Ownership, governance and sustainability |
| `/supporters` | Supporters and declarations of support |
| `/roadmap` | Development and milestones |
| `/faq` | Frequently asked questions |
| `/contact` | Contact, partnerships and press |

Review the existing routes and content before making changes. Preserve existing technical content, documentation and working functionality. Consolidate overlapping pages where appropriate and maintain redirects for changed URLs.

The primary navigation should remain relatively minimal:

- The project
- Principles
- Technology
- Supporters

Place secondary pages in the footer and link to them contextually throughout the website.

Include a distinct entry point for signing in or trying Idun when the functionality is available.

## 3. Homepage

Build the homepage as an editorial introduction to the initiative, using the following content structure.

### Hero

**Open identity for an independent internet.**

Our digital identities should not depend on a handful of technology companies. Idun is building open, independent and privacy-preserving infrastructure that connects people with digital services.

Primary link: Explore the project

Secondary link: Explore the technology

Visually introduce the Continue with Idun button as a central expression of the project.

### What is Idun?

**A shared foundation for digital identity.**

Every day, we use digital identities to access communities, services, publications and conversations. Yet the infrastructure connecting us to these services is often controlled by the same companies that dominate the digital economy.

Idun proposes a different approach: a shared identity infrastructure that independent services can build upon, based on open technology, trusted verification and respect for personal privacy.

Through Continue with Idun, people should be able to access participating services without creating a completely separate identity for each one.

Link to the project description.

### Why are we building Idun?

**Independence begins with infrastructure.**

Building independent digital services is not simply a question of creating alternatives to existing platforms. It also requires alternatives to the infrastructure upon which those platforms depend.

Authentication, identity verification and trust are fundamental building blocks of digital participation. They should be accessible to independent organisations, communities and developers without requiring unnecessary dependencies on dominant technology companies.

Idun aims to make these building blocks more accessible.

Link to the founding principles.

### Trust without surveillance

**Knowing that someone is a real person should not require knowing everything about them.**

Digital services have legitimate reasons to establish trust with their users. They may need to know whether someone meets an age requirement, holds a particular credential or has verified their identity.

But establishing trust should not automatically require exposing a person's full legal identity or collecting unnecessary personal information.

Idun aims to make privacy-preserving verification a practical option for everyday digital services.

Explain the distinction between authentication, identity verification and public identity.

Link to the privacy page.

### Continue with Idun

Introduce the authentication experience through a designed example or interactive demonstration.

Show a conceptual flow:

1. A person visits an independent service.
2. They select Continue with Idun.
3. They authenticate with their Idun account.
4. If required, they verify relevant identity attributes.
5. They review the information being requested.
6. They continue to the service.

Use the actual Idun icon and establish a reusable visual component for the Continue with Idun button.

If the live authentication flow is not yet available, clearly label this as a demonstration.

Do not collect personal information through a simulated flow.

### An ecosystem, not another platform

Explain how Idun could connect independent digital services, including:

- Social networks
- Online communities
- News and publications
- Associations
- Events
- Public-interest digital services
- Federated applications

Create a simple diagram illustrating how independent services can connect to shared identity infrastructure while retaining their autonomy.

Avoid implying that Idun automatically controls, synchronises or connects all user data across these services.

### Built on open technology

Introduce the technical foundations and the existing open-source repositories.

Feature EUDI Wallet, AltID, AT Protocol and ActivityPub.

Explain their different roles in accessible language.

Include direct links to the relevant repositories and the full technology page.

### Help build Idun

**Independent infrastructure requires collaboration.**

Idun invites developers, researchers, civil society organisations, independent digital services and public institutions to participate in the development of an open identity ecosystem.

Include links to:

- Support the initiative
- Become a pilot partner
- Contribute to the technology
- Get in touch

Do not display fictional partners, endorsements, logos or funding organisations.

## 4. Project description

Create a substantial long-form editorial page inspired by the structure of Theta's project description.

This should be a reference document that can be shared with foundations, policymakers, journalists, prospective partners and open-source contributors.

Target approximately 2,500–3,500 words, provided the content justifies the length.

Include an introduction, a short summary, a linked table of contents and references.

Organise the document into seven chapters.

### 01 — The infrastructure of digital identity

Explain how authentication has become a fundamental part of everyday digital participation.

Discuss fragmented identities, platform dependencies, repeated identity verification and the influence of dominant authentication providers.

Explain why independent applications need independent infrastructure.

### 02 — The European opportunity

Introduce European digital sovereignty, national electronic identity systems, eIDAS and the European Digital Identity Wallet framework.

Explain the opportunity to make trusted identity useful beyond banking, government and regulated services.

Distinguish between existing infrastructure, emerging standards and future opportunities.

Explain why Idun complements rather than replaces national identity systems and wallets.

### 03 — Trust without surveillance

Discuss the relationship between trust, privacy, accountability, anonymity and pseudonymity.

Explain why verified identity does not necessarily mean publicly identifiable identity.

Describe data minimisation and selective disclosure in accessible terms.

Acknowledge that verification introduces its own privacy and exclusion risks, and explain how the project aims to address them.

### 04 — From platforms to protocols

Introduce the distinction between platform-specific identities and interoperable digital identities.

Explain ActivityPub and AT Protocol in a way that non-technical readers can understand.

Describe the potential for portable identity attestations and federated trust.

Be explicit that interoperability between these protocols is not automatic and requires further technical development.

### 05 — The Idun project

Describe the proposed infrastructure and its components:

- Continue with Idun
- Authentication and account management
- National electronic identity integrations
- EUDI Wallet credential verification
- Privacy-preserving identity attestations
- Connected services and permissions
- Federated identity integrations
- Potential AT Protocol personal data hosting
- Open-source reference implementations

Include a high-level architecture diagram.

### 06 — Ownership and sustainability

Explain why the organisation operating identity infrastructure matters as much as the technology itself.

Discuss independent governance, transparency, sustainable financing, operational resilience, open standards and avoiding vendor lock-in.

Describe governance arrangements accurately as they currently exist.

Present future organisational structures as proposals, not established facts.

### 07 — Building an ecosystem

Describe the initial implementation, reference integrations, pilot programme and long-term ambition.

Explain how other organisations can participate without giving up their independence.

Conclude with an invitation to collaborate.

### Research and references

Use primary sources wherever possible:

- European Commission
- Official EUDI Wallet documentation and Architecture and Reference Framework
- Danish Agency for Digital Government
- EUR-Lex
- OpenID Foundation
- W3C
- AT Protocol documentation
- Relevant academic research and digital rights publications

Cite factual, legal and statistical claims.

Do not fabricate research, quotations, statistics or evidence.

## 5. Founding principles

Create a dedicated principles page.

Develop six principles with a short introduction and two to three paragraphs explaining each.

### Independence

Digital identity infrastructure should not create unnecessary dependence on commercial platforms, individual vendors or proprietary ecosystems.

### Privacy

Personal information should be collected and disclosed only when necessary for a defined purpose.

### Individual agency

People should have meaningful control over their identities, connected services and disclosed information.

### Interoperability

Identity infrastructure should be built on open standards wherever possible, enabling independent services and implementations to coexist.

### Transparency

The technology, governance, policies and limitations of the infrastructure should be understandable and open to scrutiny.

### Accessibility

Trusted digital participation should be accessible to people with different abilities, backgrounds, technical experience and access to electronic identity systems.

These are design commitments and project principles. Do not present them as evidence that the implementation already fulfils every commitment.

## 6. Technology and open source

The technology section is a first-class part of idun.org and should retain and expand the existing technical content.

It should be useful for software developers, infrastructure engineers, open-source contributors and organisations evaluating an integration.

Organise the page into the following sections.

### Architecture

Explain the distinction between:

- Identity and credential issuers
- Credential verification
- Idun authentication and account management
- Authorisation and claims
- Relying parties
- Federated social identities

Show a layered architecture diagram illustrating how these components relate.

Review the existing implementation before describing technical architecture. Clearly distinguish between implemented and proposed components.

### Open-source projects

Create a reusable repository card component featuring:

- Repository name
- Description
- Purpose within the Idun ecosystem
- Primary language, if useful
- Licence
- Development status
- GitHub link
- Documentation link, where available

Feature the three existing repositories.

**eudi-verifier**

Describe its role in receiving and verifying credentials presented through European Digital Identity Wallets.

Link directly to the repository.

**altid**

Describe its role in integrating with the Danish AltID infrastructure.

Link directly to the repository.

**idun**

Describe the main Idun project and website, including authentication functionality where implemented.

Link directly to the repository.

Inspect each repository's README, licence, package metadata and implementation to ensure that the descriptions are accurate.

Resolve the canonical repository URLs rather than guessing the GitHub organisation or repository path.

Add additional repositories as they become available, including a potential PDS implementation.

### Continue with Idun integration

Explain how an independent service could integrate with Idun.

Describe the intended developer experience, including:

- Application registration
- Authentication requests
- Redirects and callbacks
- Scopes and claims
- Identity verification requirements
- Account linking
- Session management
- Revocation

Use OAuth 2.0 and OpenID Connect terminology where applicable to the actual architecture.

Include code examples only when they correspond to implemented or documented interfaces.

Do not present placeholder API endpoints or proposed SDKs as operational.

### Identity verification

Explain the different potential sources of trusted identity, including AltID, national eIDs and EUDI Wallets.

Show which integrations are implemented, experimental or planned.

### Federated identity

Explain the proposed role of Idun within ActivityPub and AT Protocol ecosystems.

Include:

- Portable identity attestations
- Decentralised identifiers
- Verified identity claims
- Account ownership
- AT Protocol Personal Data Servers
- Cross-protocol interoperability

Explain technical limitations and the distinction between portable identity, portable credentials, portable social graphs and portable content.

Do not imply that these are equivalent.

### Technical documentation

Preserve existing technical documentation and make it discoverable through the technology page.

Provide links to repository READMEs and relevant external specifications.

## 7. Individuals and organisations

Create separate pages addressing the two main audiences.

### For individuals

Focus on:

- A familiar sign-in experience
- Reduced identity fragmentation
- Greater transparency about shared information
- Privacy-preserving verification
- Control over connected services
- Participation across independent digital services

Use concrete examples rather than abstract technical terminology.

### For organisations

Focus on:

- An independent authentication alternative
- Reduced complexity when integrating identity verification
- Access to common identity standards
- Flexible verification requirements
- Less unnecessary personal data collection
- Open-source infrastructure
- Interoperability and avoidance of lock-in

Explain the value for independent media, associations, online communities, software companies and public-interest services.

Include an invitation to participate as a pilot partner.

## 8. Privacy and FAQ

Privacy should be explained at a practical level.

Address questions such as:

- What is the difference between signing in and verifying my identity?
- Does Idun need to know my legal name?
- Can I participate using a pseudonym?
- What information does Idun receive?
- What information does Idun store?
- What information does a connected service receive?
- Can services track me across different websites?
- Can I disconnect a service?
- What happens if I lose access to my account?
- Can I use Idun without a national electronic identity?
- Does Idun replace AltID, MitID, BankID or EUDI Wallets?
- Who operates Idun?
- How is Idun funded?
- Can organisations host their own implementation?
- What happens if Idun ceases to operate?

Ensure answers reflect actual functionality and organisational arrangements.

Distinguish information received by Idun from information disclosed to relying parties.

Do not make absolute privacy, security, anonymity or GDPR-compliance guarantees.

Do not describe project principles as a legally binding privacy policy. Keep any existing legal privacy notice separate.

## 9. Supporters and participation

Create a structure inspired by Theta's declarations of support.

Distinguish between three forms of participation:

**Supporters**

Organisations and individuals who endorse the vision and principles.

**Pilot partners**

Organisations interested in evaluating, testing or integrating Idun.

**Project partners**

Organisations actively contributing development, research, financing or governance.

Create a public declaration of support:

> We support the development of open, independent and privacy-preserving digital identity infrastructure.
>
> We believe that individuals should have greater control over their digital identities, and that organisations should be able to establish trust with their users without unnecessary dependence on dominant technology platforms.
>
> We support the vision of Idun as an open-source initiative connecting trusted identity verification with interoperable digital services.

Clarify that supporting the vision does not create a financial, technical or contractual commitment.

Prepare the page to display confirmed supporters in the future.

Until supporters have been confirmed, focus on inviting participation rather than displaying an empty logo grid or fabricated endorsements.

## 10. Roadmap

Create a public roadmap with the following proposed phases.

| Phase | Objective |
|---|---|
| 01 | Identity verification through AltID and EUDI Wallets |
| 02 | Working Continue with Idun authentication |
| 03 | Authentication across multiple independent services |
| 04 | Federated identity and trust through AT Protocol and ActivityPub |
| 05 | Independent third-party pilot integrations |
| 06 | Sustainable operations and independent governance |

Derive actual development statuses from the existing repositories and project configuration.

Use clear statuses such as Available, Experimental, In development, Planned and Exploratory.

Do not invent deadlines or represent aspirational milestones as completed.

## 11. Typography

Use two typeface families throughout the website:

- Lilex — primary sans serif/monospace typeface
- Newsreader — editorial serif typeface

Both typefaces should be self-hosted using Fontsource variable packages:

- `@fontsource-variable/lilex`
- `@fontsource-variable/newsreader`

Use the project's existing package manager.

Verify the package exports and correct CSS font-family declarations. Include Newsreader's optical sizing support and italic styles where required.

Do not load fonts remotely from Google Fonts.

### Lilex

Use for:

- Navigation
- Page titles
- Section headings
- Buttons
- Authentication interfaces
- Labels
- Metadata
- Repository cards
- Technical diagrams
- Code examples
- Tables and technical reference material

Use regular and medium weights predominantly. Reserve semibold for emphasis.

Avoid excessive uppercase text and heavy bold headings.

Lilex is monospaced, so ensure that headings wrap gracefully and do not become unnecessarily wide.

Disable programming ligatures in general interface text where they affect readability.

### Newsreader

Use for:

- Editorial body copy
- Project descriptions
- Introductory passages
- Manifestos and principles
- Essays
- Quotations
- Long-form FAQ answers

Use optical sizing and a comfortable regular weight.

Suggested starting values:

- Editorial body: 19–21px
- Editorial introduction: 24–28px
- Line height: 1.5–1.65
- Reading width: approximately 65–75 characters
- Paragraph spacing: approximately 1em

Adjust these values responsively.

Use genuine italics for emphasis, quotations and references.

The combination should create a contrast between technical precision and understated editorial warmth.

## 12. Visual and editorial direction

The website should feel like a combination of:

- An independent research institute
- A European public-interest initiative
- An editorial publication
- A mature open-source infrastructure project

Retain the existing Idun visual identity and icon.

Prioritise typography, whitespace, restrained colour, clear hierarchy and simple architectural illustrations.

Use a warm, near-white editorial background if compatible with the existing colour palette.

Avoid:

- Generic SaaS landing page aesthetics
- Excessive cards and rounded containers
- Gradients and glassmorphism
- Decorative illustrations without informational purpose
- Stock photography
- Excessive badges
- Overly playful iconography
- Aggressive conversion-oriented language
- Unsubstantiated claims about security or independence

Use relatively flat layouts, typographic sections, thin dividing lines and numbered chapters.

Long-form pages should feel like reading a well-designed publication rather than browsing a marketing website.

## 13. Implementation requirements

Start by reviewing the existing website, routes, content, design tokens, authentication functionality and available repositories.

Extend the existing architecture rather than unnecessarily rebuilding the website.

- Preserve existing authentication and account functionality.
- Reuse existing components where appropriate.
- Separate editorial content from presentation.
- Store substantial editorial content in Markdown or the project's existing content system.
- Create reusable editorial layout and technical documentation components.
- Add linked tables of contents to long-form pages.
- Support responsive layouts and keyboard navigation.
- Target WCAG 2.2 AA accessibility.
- Add meaningful page titles, metadata, canonical URLs and social sharing metadata.
- Maintain a sitemap.
- Ensure all repository links and internal navigation are valid.
- Prepare the content architecture for future localisation, initially publishing in British English.

Write complete, substantive website content. Do not leave placeholder paragraphs or unfinished sections.

Use a consistent editorial voice: calm, precise, thoughtful, accessible and confident without exaggeration.

Maintain a clear distinction between existing functionality, work in progress, design commitments and long-term ambitions.

At the end of the implementation, provide a summary of the pages created, existing content retained, technical claims requiring further verification and any decisions requiring input from the project maintainers.

## Overall ambition

Someone visiting idun.org should come away understanding:

1. Why independent digital identity infrastructure matters.
2. Why Continue with Idun could be useful to them.
3. How trusted verification can coexist with privacy.
4. How Idun relates to European identity infrastructure.
5. How the technology works and where its source code can be found.
6. How they or their organisation can participate.

The website should make Idun credible to both a non-technical civil society organisation and an experienced software engineer.