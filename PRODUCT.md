# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Civil society organisations, prospective institutional and pilot partners, individuals exploring independent sign-in, and software developers evaluating or contributing to Idun.

## Product Purpose

Explain how Idun’s five mechanisms give people control over identity separation, voluntary association and portable social identity. Continue with Idun is the sign-in expression of this wider infrastructure, alongside verification and PDS hosting.

## Capabilities and Constraints

The existing checkout implements proof-of-concept accounts, OpenID Connect, consent, account management and AltID verification adapters. A genuine wallet exchange remains unverified. The accepted architecture separates authentication, human verification and user-controlled association. Private persona/principal storage and native pairwise separation have integration tests; the OIDC persona-selection broker and signed association issuance remain planned. PDS hosting is fundamental: Alfred reported the server from the separate idun-pds repository deployed at https://pds.idun.org on 11 December 2026. Private persona/inventory management and invite-based PDS provisioning are implemented locally, with browser OAuth connection on the same inventory. Live activation and migration acceptance remain separate. Preserve authentication routes and existing technical documentation. Svelte 5, Bun, semantic HTML, rem sizing, no Tailwind. See docs/architecture.md for the governing model.

## Five foundations

These five foundations describe the aims of Idun:

| Mechanism | Purpose |
| --- | --- |
| Identity verification | Prove that you're a real person without revealing who you are. |
| Identity separation | Keep your identities on different platforms separate and private. |
| Identity association | Show that your accounts on different platforms belong to you, when you choose to. |
| AT Protocol identity | Own a portable social identity and take your data with you between platforms. |
| ActivityPub identity | Connect and verify your identities across the Fediverse, regardless of where they are hosted. |

Use this exact wording in the public overview, with identity verification first. Identity separation uses pairwise identifiers; explain that term in technical detail. AT Protocol identity combines DID continuity and PDS hosting. ActivityPub identity describes planned account control checks and voluntary associations across the Fediverse. Verification, association and hosting are independent choices. No shared owner, verification result or host automatically publishes an association. Pairwise identifiers do not prevent all tracking; a public DID stays recognisable where it is used. Keep availability explicit: OIDC persona selection, signed association issuance and ActivityPub integration remain planned. Private AT identity management/provisioning are implemented locally and require deployment configuration.

## Brand Commitments

Use the supplied walnut icon, navy identity and precise, calm voice. Light-mode page backgrounds are white. The header wordmark is medium weight at 1.25rem, with a 1.5rem icon. The supplied brief specifies Lilex for interface and headings, Newsreader for editorial copy, self-hosted variable fonts, minimal navigation, flat layouts and thin rules. Theta is an editorial structure reference, not a source of claims about Idun.

## Evidence on Hand

The supplied brief is retained at docs/exploration/brief.md. The working checkout and sibling altid, eudi-verifier and idun-pds repositories establish implementation status. No supporters, funding commitments or independent governance structure have been confirmed. Core repository licences and a public contact address remain open.

## Product Principles

Distinguish implemented capabilities from ambitions. Authentication, human verification and explicit identity association are independent. Require pairwise identifiers and persona separation by default. Never automatically disclose shared ownership or verification. Users decide where identities converge and where they remain separate. Minimise personal data and preserve PDS portability. Make source and limitations discoverable. Preserve service autonomy.

## Accessibility & Inclusion

Target WCAG 2.2 AA, responsive reading, keyboard navigation and meaningful accessible names. Verification must not be presented as a universal requirement for participation.

## Documentation and badges

/docs introduces practical site resources, with a badge builder at /docs/badge. Badge heights are 32, 40, 48 and 56 with matching type sizes 14, 16, 20 and 24. These are fixed height/type pairs; type size cannot be chosen separately. Support white on black and black on white, with an absolute 8px (0.5rem) corner minimum up to half the badge height for a pill. Provide HTML copying and SVG download with the font included. Badge styling does not itself implement authentication.

## Measurement conventions

Use 4px (0.25rem) increments for spacing and component dimensions, a standard type scale with deliberate 14px and 18px steps, and the fixed badge pairs. Preserve 1px borders and 2px focus outlines. Proportional values such as line heights, letter spacing and SVG coordinates are not part of the spacing scale.

Badge previews use a contrasting background instead of an outline on the badge. Default to the badge colour that matches the actual page background: white on a light page and black on a dark page. Show that variant first in the size examples. HTML and SVG exports have no badge border.

Typography: Public Sans is the chosen sans-serif family for public navigation and ordinary interface copy, loaded from Fontsource. Keep Newsreader serif for longer body text and Lilex mono for headlines, small print, mechanism names, code, wordmarks and fixed badge artwork. Remove the comparison selector and unused trial fonts.
