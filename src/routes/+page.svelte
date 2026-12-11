<script lang="ts">
  import PageMeta from '#lib/components/editorial/PageMeta.svelte'
  import IdentityDemo from '#lib/components/editorial/IdentityDemo.svelte'
  import Architecture from '#lib/components/editorial/Architecture.svelte'
  import IdentityFoundations from '#lib/components/editorial/IdentityFoundations.svelte'
</script>

<PageMeta title="Open identity for an independent internet" description="Open digital identity services for independent websites and social platforms. Sign-in, verification and portable social identities." />

<header class="introduction">
  <h1>Open identity for an independent internet</h1>
  <p>Idun is building open digital identity services for independent websites and social platforms. Our aim is to give people and organisations a choice about who they trust with their identity.</p>
  <nav aria-label="Explore Idun"><a href="/project">About the project</a><a href="/technology">How it works</a></nav>
</header>

<section class="editorial-row" aria-labelledby="foundation-title">
  <h2 id="foundation-title">The foundations of Idun</h2>
  <article>
    <IdentityFoundations />
    <a href="/technology#the-foundations-of-idun">How Idun works</a>
  </article>
</section>



<section class="editorial-row" aria-labelledby="independence-title">
  <h2 id="independence-title">For independent services</h2>
  <article><p>An association, publication or community should be able to choose who handles its accounts and sign-in.</p><p>We’re building Idun so smaller services can share that work while keeping their own rules and relationships with members.</p><a href="/principles">Read our principles</a></article>
</section>

<section class="privacy-section" aria-labelledby="trust-title">
  <h2 id="trust-title">Privacy and verification</h2>
  <p>Signing in, verifying identity and connecting accounts are separate choices.</p>
  <section aria-label="Three independent choices">
    <article><h3>Sign in privately</h3><p>Pairwise identifiers keep unrelated services from being given a common account ID. They don’t prevent every kind of tracking.</p></article>
    <article><h3>Verify when needed</h3><p>Verification checks evidence about the person behind an account. It doesn’t automatically disclose their other identities.</p></article>
    <article><h3>Connect by choice</h3><p>Planned association controls will let you prove which accounts are yours and choose who can see the connection.</p></article>
  </section>
  <a href="/privacy">Read about privacy and verification</a>
</section>

<section id="experience" class="editorial-row" aria-labelledby="experience-title">
  <article><h2 id="experience-title">Try the sign-in demo</h2><p>Follow the steps without entering personal information or connecting a wallet.</p><p>Idun’s account service is an early version. AltID verification still needs a real wallet test.</p><a href="/individuals">Idun for individuals</a><a href="/organisations">Idun for organisations</a></article>
  <IdentityDemo />
</section>

<section class="editorial-row" aria-labelledby="ecosystem-title">
  <article><h2 id="ecosystem-title">Services keep their own rules</h2><p>A publication, community and association could all offer Idun sign-in. Each would keep its own membership, moderation and access rules.</p><a href="/project#07-pilot-integrations">Read about pilot integrations</a></article>
  <Architecture ecosystem />
</section>

<section class="technology-section" aria-labelledby="technology-title">
  <header><h2 id="technology-title">The technology behind Idun</h2></header>
  <dl>
    <dt>EUDI Wallets</dt><dd>A framework for sharing identity credentials from a wallet. Support for more wallets is planned.</dd>
    <dt>AltID</dt><dd>Our first wallet integration. The code still needs a real wallet test.</dd>
    <dt>OpenID Connect</dt><dd>The standard Idun uses to sign you in and share agreed information with a registered service.</dd>
    <dt>AT Protocol DID</dt><dd>A lasting identifier for a social identity, separate from a service’s pairwise sign-in identifier.</dd>
    <dt>PDS</dt><dd>Hosts a social account and its data. Early tools exist; self-service management is planned.</dd>
    <dt>ActivityPub</dt><dd>A protocol for social applications across servers. Idun’s ActivityPub identity checks are planned.</dd>
  </dl>
  <nav aria-label="Technology resources"><a href="/technology">Code & documentation</a><a href="https://github.com/idun-org/eudi-verifier">eudi-verifier</a><a href="https://github.com/idun-org/altid">altid</a><a href="https://github.com/idun-org/idun">idun</a><a href="https://github.com/idun-org/idun-pds">idun-pds</a></nav>
</section>

<section class="participation" aria-labelledby="participate-title">
  <h2 id="participate-title">Help us build Idun</h2>
  <p>Run a service you’d like to connect? Talk to us about a test integration, or help with code, privacy and accessibility.</p>
  <nav aria-label="Participate"><a href="/supporters">Support the project</a><a href="/organisations">Become a pilot partner</a><a href="/technology#open-source-projects">Help with the code</a><a href="/contact">Get in touch</a></nav>
</section>

<style>
  h1, h2, h3 { font-weight: 400; text-wrap: balance; }
  h1 { font-size: clamp(2.5rem, 5.6vw, 4.75rem); line-height: 1.12; letter-spacing: -0.04em; margin: 0; max-inline-size: 21ch; }
  h2 { font-size: clamp(1.5rem, 2.8vw, 2rem); line-height: 1.3; letter-spacing: -0.025em; margin: 0; }
  p { font-family: var(--editorial-font); font-size: 1.5rem; line-height: 1.55; margin: 0 0 1.25rem; }
  a { font-size: 0.875rem; text-underline-offset: 0.3em; }
  .introduction { padding-block: clamp(3rem, 7vw, 6rem) 4rem; }
  .introduction > p { max-inline-size: 46rem; font-size: clamp(1.5rem, 2.2vw, 1.75rem); line-height: 1.45; margin-block: 2rem; }
  .introduction nav { display: flex; gap: 1.5rem 2.5rem; flex-wrap: wrap; }
  .introduction nav a { min-block-size: 2.75rem; display: inline-flex; gap: 1.25rem; align-items: center; }
  .editorial-row { display: grid; grid-template-columns: 1fr 1.25fr; gap: 5rem; padding-block: 4.5rem; border-block-end: 1px solid var(--border); align-items: start; }
  .editorial-row article > a { display: block; inline-size: fit-content; margin-block-start: 1.5rem; }
  .editorial-row article > h2 { margin-block-end: 1.5rem; }
  .editorial-row article > :global(table) { margin-block: 2rem; }
  .privacy-section { margin-block: 0; padding-block: 4rem; border-block-end: 1px solid var(--border); }
  .privacy-section > p { font-size: clamp(1.75rem, 3vw, 2.5rem); max-inline-size: 37ch; line-height: 1.3; margin-block: 1.5rem 2.5rem; }
  .privacy-section > section { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
  h3 { font-size: 1rem; border-block-start: 1px solid var(--border); padding-block-start: 1rem; margin: 0 0 1rem; }
  .privacy-section article p { font-size: 1.25rem; }
  .privacy-section > a { display: inline-block; margin-block-start: 1.5rem; }
  .technology-section { padding-block: 4rem; border-block-end: 1px solid var(--border); }
  .technology-section header { display: grid; grid-template-columns: 1fr 1.25fr; gap: 5rem; }
  .technology-section dl { display: grid; grid-template-columns: 1fr 1.25fr; margin: 1.5rem 0 2rem; }
  dt, dd { border-block-start: 1px solid var(--border); padding-block: 1rem; }
  dt { font-size: 1rem; padding-inline-end: 2rem; }
  dd { margin: 0; font-family: var(--editorial-font); font-size: 1.25rem; line-height: 1.5; }
  .technology-section nav { display: flex; flex-wrap: wrap; gap: 1rem 2rem; }
  .participation { padding-block: 4.5rem 2rem; }
  .participation h2 { max-inline-size: 33ch; font-size: clamp(1.75rem, 3.2vw, 2.75rem); }
  .participation > p { max-inline-size: 48rem; margin-block: 2rem; }
  .participation nav { display: grid; grid-template-columns: 1fr 1fr; gap: 0 3rem; }
  .participation nav a { display: block; padding-block: 1.25rem; border-block-start: 1px solid var(--border); text-decoration: none; }
  .participation nav a:hover { text-decoration: underline; }
  @media (max-width: 58rem) { .editorial-row { gap: 2.5rem; } .technology-section header { gap: 2.5rem; } }
  @media (max-width: 44rem) { .introduction { padding-block: 3rem; } .editorial-row, .technology-section header { grid-template-columns: 1fr; gap: 2.5rem; } .editorial-row { padding-block: 3rem; } .privacy-section > section { grid-template-columns: 1fr; gap: 1rem; } .technology-section dl { grid-template-columns: 1fr; } dt { padding-block-end: 0.5rem; } dd { border: 0; padding-block-start: 0; } .participation nav { grid-template-columns: 1fr; } }
</style>
