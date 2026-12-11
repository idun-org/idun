---
name: Idun
description: A calm editorial identity for open, independent digital infrastructure.
colors:
  navy: "#0c1534"
  paper: "#fff"
  badge-black: "#000"
  rule: "#c3c4c7"
  muted-ink: "#434b63"
  identity-white: "#fff"
  selection-coral: "#D8514B"
  selection-cream: "#FCFAEF"
typography:
  display:
    fontFamily: "'Lilex Variable', 'Lilex', monospace"
    fontSize: "clamp(2.5rem, 5.6vw, 4.75rem)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.04em"
  article-title:
    fontFamily: "'Lilex Variable', 'Lilex', monospace"
    fontSize: "clamp(2rem, 4.5vw, 3.75rem)"
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "'Lilex Variable', 'Lilex', monospace"
    fontSize: "clamp(1.5rem, 2.8vw, 2rem)"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  prose-heading:
    fontFamily: "'Lilex Variable', 'Lilex', monospace"
    fontSize: "clamp(1.5rem, 2.1vw, 1.75rem)"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "-0.02em"
  body:
    fontFamily: "var(--editorial-font)"
    fontSize: "1.25rem"
    lineHeight: 1.6
  home-body:
    fontFamily: "var(--editorial-font)"
    fontSize: "1.5rem"
    lineHeight: 1.55
  label:
    fontFamily: "var(--body-font)"
    fontSize: "0.875rem"
    lineHeight: 1.65
  continue-label:
    fontFamily: "var(--body-font)"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.65
  masthead-wordmark:
    fontFamily: "'Lilex Variable', 'Lilex', monospace"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.65
  badge-small:
    fontFamily: "'Lilex', ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0"
  badge-medium:
    fontFamily: "'Lilex', ui-monospace, monospace"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0"
  badge-large:
    fontFamily: "'Lilex', ui-monospace, monospace"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0"
  badge-extra-large:
    fontFamily: "'Lilex', ui-monospace, monospace"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0"
rounded:
  square: "0"
  badge-minimum: "0.5rem"
components:
  continue-link:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    typography: "{typography.continue-label}"
    rounded: "{rounded.square}"
    padding: "1rem 1.25rem"
  continue-button:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    typography: "{typography.continue-label}"
    rounded: "{rounded.square}"
    padding: "1rem 1.25rem"
  continue-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
  demo-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "1rem 1rem"
  demo-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "1rem 1rem"
  badge-black:
    backgroundColor: "{colors.badge-black}"
    textColor: "{colors.paper}"
    typography: "{typography.badge-medium}"
    rounded: "{rounded.badge-minimum}"
    padding: "0 1rem"
    height: "2.5rem"
  badge-white:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.badge-black}"
    typography: "{typography.badge-medium}"
    rounded: "{rounded.badge-minimum}"
    padding: "0 1rem"
    height: "2.5rem"
  email-input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    rounded: "{rounded.square}"
    padding: "0.75rem 0.75rem"
---

# Design System: Idun

## Overview

Idun retains its existing navy identity and uses the supplied walnut-shaped SVG icon. The public website uses a white editorial surface, Lilex headings, Public Sans interface text and Newsreader prose. Its voice is precise and calm; typography, whitespace and thin rules carry the hierarchy.

This document records the implemented editorial system and the supplied brief, rather than introducing a new visual metaphor. The public styling is scoped through `main[data-public]`. Account and verification screens retain their existing identity palette and component rules. The source defines the behavior below; this document does not certify rendered visual compliance or a WCAG audit.

**Key Characteristics:**

- Navy ink on white for public pages.
- Lilex headings and small print, Public Sans interface text and Newsreader reading text.
- Flat typographic sections, thin rules and square public interface controls; configurable badges are a scoped exception.
- Restrained navigation and explicit implementation-status text.
- A separate identity-route palette and a scoped AltID brand exception.

## Colors

The public palette uses one primary ink and quiet neutral surfaces; it does not define secondary accent families or a tonal scale.

### Primary

- **Navy:** public text, links, focus outlines and filled Continue with Idun controls. Strong specimen rules use the same ink.

### Neutral

- **Paper:** white public page background and reversed text inside filled controls.
- **Badge black:** the badge builder’s black fill or inverse black foreground. Badge examples use black and white rather than the public navy action palette.
- **Rule:** public dividers, input strokes and demonstration boundaries.
- **Muted ink:** reading metadata, document contents and explanatory captions.
- **Identity white:** the identity-route light background and dark-mode text.

Selection uses coral text on cream in the base light palette, with these roles reversed in dark mode. These selection colors are inherited by public pages; they are not public action colors.

**The Route Boundary Rule.** Apply the public background and muted rules only where the public layout is present. Identity routes use white with navy text in light mode, and navy with white text in dark mode. Their borders follow text color. The public layout forces the light color scheme even when the operating system prefers dark mode.

## Typography

**Headings and small print:** Lilex Variable, with Lilex and monospace fallbacks.

**Navigation and ordinary interface text:** Public Sans Variable, with sans-serif fallbacks.

**Editorial prose:** Newsreader Variable, with Georgia and serif fallbacks.

Public fonts are self-hosted through `@fontsource-variable/public-sans`, `@fontsource-variable/lilex` and Newsreader's standard normal and italic CSS faces. Public main content and long-form prose enable optical sizing. Public interface ligatures are disabled. The root also retains static Lilex faces for existing screens; do not assume the public variable-font override applies to identity routes.

### Hierarchy

- **Display:** homepage headline; balanced, left aligned, limited to 21ch.
- **Article title:** long-form page title; balanced and limited to 25ch.
- **Headline:** homepage section headings; regular weight and balanced wrapping.
- **Prose heading:** long-form section headings, separated from preceding copy by 3rem.
- **Body:** long-form paragraphs, lists and blockquotes. Paragraph separation is 1.25em; strong text uses weight 600, and blockquotes use the italic face.
- **Home body:** homepage editorial paragraphs. Introductions use fluid larger Newsreader text rather than the ordinary body role.
- **Label:** navigation and small action links. Reading metadata and repository metadata use smaller local sizes from their components.
- **Continue label:** the named sign-in action, medium weight.
- **Masthead wordmark:** Lilex at 1.25rem, weight 500, beside a 1.5rem icon with a 0.5rem gap. The icon retains 0.25rem padding. On hover and keyboard focus, a badge wraps the icon and wordmark together, with 0.5rem corners and a background mixing 10% current text colour with transparency.
- **Badge labels:** medium-weight Lilex with line height 1. The four fixed height/type pairs are 2rem/0.875rem, 2.5rem/1rem, 3rem/1.25rem and 3.5rem/1.5rem. Choosing a badge size selects its fixed type size.

**The Typeface Roles Rule.** Use Public Sans for public navigation and ordinary controls, Lilex for headings, small print, mechanism names and code, and Newsreader for longer editorial reading. Preserve the existing Inter Semibold treatment on the AltID verification action as a service-specific exception.

## Layout

Public main content, masthead, email updates and footer share a centered maximum width of 76rem and a desktop width of `100% - 5rem`. At 42rem and below, the public width becomes `100% - 2.5rem`. Homepage editorial rows pair a heading column with a slightly wider reading column (`1fr 1.25fr`), with a 5rem gap and 4.5rem vertical padding. Gaps reduce at 58rem; rows stack at 44rem with 3rem vertical padding. These are implemented patterns, not a universal spacing scale.

Long-form articles pair a 15rem sticky contents rail with flexible prose, separated by 4.5rem. Prose is capped at 47rem. At 64rem the rail reduces to 12rem and the gap to 2.5rem. At 48rem the rail becomes static above the article and its links use two columns; at 28rem they use one. Introductory text is capped at 48ch; repository descriptions at 65ch.

The masthead wraps its navigation onto another row at 52rem. The public footer becomes one column at 42rem. The update form stacks its email field and action at 24rem. Diagrams rearrange at 38rem; the demonstration reduces padding at 32rem. Follow the relevant component's breakpoint rather than imposing a shared invented breakpoint scale.

The documentation shell at `/docs` uses a 12rem sidebar and flexible article with a 3rem gap. At 62rem it reduces to a 10rem sidebar and 2rem gap; at 48rem the sidebar becomes a horizontal navigation above the article. The badge builder and size comparisons stack at 62rem.

Identity content retains a separate 36rem inner maximum and the existing outer layout sizing. Use semantic `header`, `main`, `section`, `article`, `aside`, `nav` and `footer` elements, with logical sizing and rem units. Hairline rules use 1px.

## Elevation & Depth

The public system is flat: no shadows, lifted cards or decorative overlays are defined. Rules, spacing, typography and navy/white reversal establish groups. The sticky document rail and the keyboard skip link are functional positioning behaviors rather than elevation styles.

Color and background transitions last 140ms with `ease-out`, enabled only when reduced motion is not requested. No entrance animation or motion-dependent hierarchy is defined.

## Shapes

Public interface controls use square corners. Exportable badges on `/docs` and `/docs/badge` are a scoped exception: their corner radius has an absolute minimum of 0.5rem and a maximum of half the selected height, producing a pill. Repository entries are open document rows with a top rule, not enclosed cards. The demonstration uses a thin rectangular border; architecture and privacy explanations use aligned ruled rows. The supplied walnut-shaped Idun icon uses the shared path from `src/lib/brand.ts` in a `0 0 1600 1600` viewBox. Inline icons use `currentColor` without a white background rectangle; the favicon uses the same supplied mark.

The AltID verification link is an existing scoped exception: its Inter label, dark service-specific fill and 2rem corner radius belong to the verification flow. Do not copy that pill treatment into public Idun controls.

## Components

### Continue with Idun

A navy filled action with the supplied walnut-shaped icon and visible text. Use the link version for navigation and the button version for an in-page action. Both share the same dimensions, a 1px ink border and a minimum block size of 3.75rem. Hover reverses paper and navy. At 24rem the label, gap and padding reduce to fit. The icon is decorative beside the text. Links use text labels without decorative arrows.

### Documentation badges

`/docs` introduces the badge resources; `/docs/badge` provides a live builder, all four sizes, HTML copying, SVG download and icon download. The exportable Continue with Idun badge is separate from the square navy public action. It offers white on black and black on white, medium-weight Lilex, the shared decorative SVG icon and no badge border. White badges sit on dark preview backgrounds; black badges sit on light preview backgrounds. The default badge matches the page background, and each size lists that variant first. Heights are 2rem, 2.5rem, 3rem and 3.5rem; type sizes are 0.875rem, 1rem, 1.25rem and 1.5rem. The fixed pairing follows their respective order; type size is derived from badge height and cannot be selected separately. Badge spacing, icon sizes, widths and corner adjustments use 0.25rem steps; the required 14px type remains 0.875rem.

Corners range from an absolute 0.5rem minimum to half the selected height. Icon size is 62.5% of height, the icon/label gap is 25% of height and horizontal padding is 37.5% of height. Default settings use a 2.5rem height, 1rem type and 0.5rem radius. The live preview is a noninteractive specimen; copied HTML uses a link whose sign-in destination must be configured by the integrating site. The SVG export embeds Lilex; HTML uses Lilex when available with a monospace fallback.

### Demonstration controls

Back uses a paper fill and navy border; Next step and Start again use navy fill. Controls have a minimum block size of 2.75rem. Hover underlines the label. The six-step demonstration includes visible synthetic-status text, a labelled progress element, a polite live region and focus movement to the changed heading. It requests no credentials.

### Inputs / Fields

The email signup section sits in a borderless box with a background mixing 10% current text colour with transparency, 2rem padding on desktop and 1.25rem on small screens. There are no divider lines above or below it. The email input and Subscribe button have no border and use 0.5rem corners. The input uses inherited Public Sans text and white fill; Subscribe uses white text on navy. The outer box radius equals the control radius plus its padding: 2.5rem on desktop and 1.75rem on small screens. Keyboard focus remains visible. The supplied outlined nut sits on the right at 6rem on desktop and 3rem on narrow screens. Its angle is baked into the supplied paths, with a 128-unit outer stroke and 96-unit internal detail stroke; apply no extra rotation. At the smallest width it occupies its own row, aligned right above the form. Its label sits above the field and submit action. Placeholder text inherits color at reduced opacity. The existing disabled submit style reduces opacity and uses a waiting cursor. Preserve the form's status and alert message regions.

### Navigation

The masthead pairs the 1.25rem medium-weight Idun wordmark with a 1.5rem icon. Docs links to `/docs` from the primary navigation, and the footer also links to `/docs/badge`. Masthead navigation links are unboxed Public Sans text with a minimum block size of 2.75rem. Navigation hover and the current page receive an underline; the home logo stays un-underlined on hover. Navigation wraps rather than becoming an invented menu control. The document contents rail uses muted ink, no default underline and ink/underline on hover. The global keyboard focus outline is 0.125rem of current ink, offset by 0.3rem. Identity screens retain their own 0.25rem offset.

### Repository entries

Open rows use a top rule and 1.75rem vertical padding. A wrapping header pairs a medium-weight repository name with plain-text status. Newsreader describes the repository; a compact Lilex definition list records role, language and licence. Source and README links remain visible. Status is information, not a colored badge or an endorsement.

### Architecture

Responsibility maps use ordered ruled rows and separate labels, names and explanatory metadata. The ecosystem version uses a grid of independent services above a navy shared-authentication block. Captions describe the conceptual or implementation boundary. Keep diagrams as readable HTML with visible status text.

## Do's and Don'ts

### Do:

- **Do** retain navy, the supplied walnut-shaped SVG icon and the white public surface.
- **Do** use Public Sans for navigation and ordinary interface text, Lilex for headings and small print, and Newsreader for editorial prose, including the italic face and optical sizing.
- **Do** use flat sections, thin rules, square public interface controls and semantic HTML; keep the badge rounding exception scoped to the badge resources.
- **Do** preserve visible link or button text, keyboard focus and the labelled demonstration states.
- **Do** keep public editorial styles scoped and respect identity-route and AltID exceptions.

### Don't:

- **Don't** add Tailwind, remote Google Fonts or a replacement brand palette.
- **Don't** turn repository rows into rounded, shadowed cards or statuses into decorative badges.
- **Don't** apply the public paper palette to identity screens or the AltID pill treatment to public controls.
- **Don't** replace implementation-status labels with visual claims of production readiness.
- **Don't** treat this source-derived document as evidence of a completed visual or accessibility audit.

## Measurement scale

Use 0.25rem (4px) steps for spacing, icon sizes, corner radii and control dimensions. Typography uses 0.75rem, 0.875rem, 1rem, 1.125rem, 1.25rem and 1.5rem before the larger heading sizes. The fixed badge height/type pairs remain 32/14, 40/16, 48/20 and 56/24. Keep 1px hairline borders and 0.125rem focus outlines. Line heights, letter spacing, fluid viewport sizing, percentages and SVG geometry are proportions rather than spacing tokens.

The filled nut artwork is the supplied straight path, shared by the header, sign-in examples, badge previews, copied HTML, SVG badge exports, icon download and favicon. The outlined signup nut uses separate pre-angled artwork with its revised outer stroke. Apply no extra rotation to either asset.

## Type families

Public Sans is the chosen sans-serif family for navigation and ordinary interface text, served locally through Fontsource with normal and italic faces. Newsreader remains the serif family for longer editorial body text. On public pages, Lilex remains on headings, small print, mechanism names, code, wordmarks and the fixed exportable badges. The comparison selector and unused trial fonts have been removed.

Signed-in account, verification and administration screens use Public Sans for headings, prose, forms, navigation and status text. Their wordmark and technical `code`/`pre` values retain Lilex. Signed-out authentication screens retain their existing typography. The top-right public action reads “Sign in” anonymously and “Your Idun” for an active session; signed-in identity screens offer “Idun.org” in the same position. These square actions retain visible keyboard focus and the existing light/dark palette. Public HTML and layout data are private and non-cacheable; the navigation state contains no account identifier or profile data.
