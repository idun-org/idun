# Idun public website exploration

Branch: `codex/editorial-website-exploration`.

## Scope

A working implementation of the supplied brief, retained at `brief.md`. The user confirmed direct implementation in the existing site. No deployment, publication, email or partner outreach was requested or performed.

The checkout already contained substantial uncommitted account/authentication work when the branch was created. Those files remain in place. This exploration changes public content and presentation; it does not change account-provider, wallet-validation, database or API behaviour.

## Pages

- `/`: editorial introduction, authentication specimen, interactive six-step demonstration, ecosystem map, foundations and participation.
- `/project`: approximately 2,800 words, summary, seven chapters, linked contents, architecture figure and primary references.
- `/principles`: six principles, each explained in two paragraphs.
- `/individuals` and `/organisations`: audience-specific explanations and participation paths.
- `/technology`: architecture, repository components, actual integration boundaries and retained documentation.
- `/privacy` and `/faq`: practical explanation grounded in the proof-of-concept implementation.
- `/governance`, `/supporters`, `/roadmap` and `/contact`: current arrangements, participation categories, development status and collaboration paths.

Editorial Markdown lives in `src/lib/content/en/`. Explicit component insertion markers place figures and repository lists without depending on heading text. Titles and descriptions live in `src/lib/content/pages.ts`. Markdown is parsed on the server from trusted repository files, not user input. Presentation is shared through `src/lib/components/editorial/`. The `en` directory provides a content boundary for future localisation; translated routes and a language switch are not implemented for public pages.

## Existing material retained

Account registration, authentication, recovery, consent, verification, connected applications, OIDC discovery, API routes and reference relying-party integration remain in place. The newsletter form and its destination are preserved; no subscription was submitted during validation.

`/stack`, `/flow`, `/credentials`, `/resilience`, `/standards` and `/open` retain their existing content and URLs. A contextual notice identifies them as early design notes and links to the current implementation map. No URL was removed, so redirects were not needed. `/roadmap` now presents the six brief phases without the earlier speculative dates; the original roadmap data/component remain in source.

The existing navy identity, icon and square controls are retained. Public editorial pages use a warm near-white background and self-hosted Fontsource variable Lilex and Newsreader; Newsreader's standard normal and italic faces include optical sizing. Existing account screens retain their compact layout, light/dark palette and AltID-specific typography.

## Evidence and sources

Reviewed local README, package metadata and implementation boundaries in Idun and the sibling AltID, EUDI verifier and PDS repositories. Canonical core URLs were confirmed through Git remotes/current site and public repository access. The PDS URL and AGPL-3.0-only declaration were confirmed from package metadata, licence and README. Core packages do not declare licences in the reviewed local material. The public Idun main branch does not yet include the local relying-party package; the technology page links to the existing repository instead of an unavailable documentation path.

Theta's homepage and project description informed information architecture, a restrained navigation model and long-form editorial structure. No Theta endorsements, funding claims, quotations or research claims were transferred to Idun.

Primary references are linked in the project document: European Commission, official EUDI ARF, AltID guidance, OpenID Foundation, W3C and AT Protocol documentation. EUR-Lex served a browser-verification gate during this session; the regulation reference is included without adding detailed legal obligations or rollout deadlines.

## Verification

- `bun run check`: zero errors and zero warnings.
- `bun run build`: passed using the existing adapter.
- HTTP smoke check: twelve editorial pages, six retained technical routes, sign-in, registration, recovery and OIDC discovery responded successfully; an unknown article returned 404.
- Internal fragment check: no missing targets among the inspected public routes. See `route-checks.json`.
- Native Safari: inspected desktop homepage/project and existing sign-in; inspected homepage at 390 and 320 viewport widths; drove all six demonstration states and verified explicit heading focus after the review fix. No account data was entered or submitted.
- Design detector on changed public targets: no findings.

These checks are not a full WCAG audit, real-wallet acceptance or a production security assessment. Inline screenshots were inspected, but a durable screenshot packet could not be saved with the available native capture tools. Independent review is consequently scoped to source/content; rendered quality remains based on the parent agent's direct observations.

## Maintainer decisions before publication

1. Confirm a public contact address and press responsibility. The exploration currently links to Workshop Europa and public repositories rather than inventing an address.
2. Confirm Idun's operator, legal relationship to Workshop Europa, governance arrangements and financing. No independent board, foundation, funding award or supporters are asserted.
3. Set licences for `idun`, `altid` and `eudi-verifier`, and confirm permissions for independent implementations.
4. Provide a separate legal privacy notice, retention schedule, support/recovery process and continuity/closure policy. `/privacy` is an explanatory page, not a binding notice.
5. Complete a genuine AltID exchange, trust-material and registration checks, real-device evaluation and appropriate independent review. Wallet and account code are labelled experimental.
6. Confirm actual service availability, approved relying parties and claim-release policy. Test integrations are not described as live independent pilots.
7. Obtain explicit permission before publishing any supporter or partner attribution.

## Technical limits made explicit

The account provider uses OpenID Connect; wallet verification is a separate exchange. Pairwise subjects reduce one correlation route but do not prevent all tracking. Disconnecting at Idun does not automatically erase relying-party data or end every local session. The current verification path transiently processes a name, does not persist raw presentations or CPR numbers, and does not prove one person per account.

The verifier remains a single-process proof of concept for active wallet response-key custody. Desktop QR completion, generic national-eID coverage, general selective-disclosure use cases, portable federated attestations and cross-protocol identity are not represented as implemented. PDS hosting tooling exists separately from Idun authentication.

Marcia, Kontrollrum and Risved MCP tools were unavailable in this session. No external memory, task or deployment update was made.

## Five-mechanism messaging update

The user's core model now organises the homepage and the project, technology, privacy and audience pages. A reusable table reads from `src/lib/content/foundations.ts`; the technology page adds explanations and current status. Pairwise identifiers prevent correlation through a shared account ID; association enables deliberate connections. Verification does not publish an association. A DID supplies social-identity continuity; a PDS hosts the account and data. PDS hosting is fundamental to Idun, with early tools available and self-service integration still planned. This updates communication only, not the account, verification, association or hosting implementation.
