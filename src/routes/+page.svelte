<script lang="ts">
  import PageMeta from '#lib/components/editorial/PageMeta.svelte'
  import ContinueWithIdun from '#lib/components/editorial/ContinueWithIdun.svelte'
  import IdentityDemo from '#lib/components/editorial/IdentityDemo.svelte'
  import Architecture from '#lib/components/editorial/Architecture.svelte'
  import IdentityFoundations from '#lib/components/editorial/IdentityFoundations.svelte'
</script>

<PageMeta title="Open identity for an independent internet" description="Keep identities separate, connect them by choice and take your social identity with you. Meet the five mechanisms behind Idun." />

<header class="introduction">
  <h1>Open identity for an independent internet</h1>
  <p>Idun is a project to build open, independent infrastructure for digital identity. Our aim is to give people more control over their digital lives and make the internet less dependent on a handful of large platforms.</p>
  <nav aria-label="Explore Idun"><a href="/project">About the project</a><a href="/technology">How it works</a></nav>
</header>

<section class="editorial-row" aria-labelledby="foundation-title">
  <h2 id="foundation-title">The foundations of Idun</h2>
  <article>
    <p>Idun brings these five parts together to give people more control over their digital identities.</p>
    <IdentityFoundations />
    <a href="/technology#the-foundations-of-idun">How Idun works</a>
  </article>
</section>

<aside class="sign-in-specimen">
  <section><h2>A familiar way<br />to sign in</h2><p>Continue with Idun is the sign-in part of the project. It’s designed to let you return to a service without giving unrelated services a shared identifier.</p><a href="#experience">See how it works</a></section>
  <section aria-label="Idun sign-in example"><ContinueWithIdun href="#experience" /><p>An example of the sign-in button.</p></section>
</aside>



<section class="editorial-row" aria-labelledby="independence-title">
  <h2 id="independence-title">Choice matters behind the scenes, too</h2>
  <article><p>Running an independent service means choosing more than its name, design and rules. It also means choosing who handles accounts and helps people get back in when something goes wrong.</p><p>We’re building Idun for organisations and developers who want more say in those choices. They should be able to understand the technology they use, question how it works and choose another provider if they need to.</p><a href="/principles">Read our principles</a></article>
</section>

<section class="privacy-section" aria-labelledby="trust-title">
  <h2 id="trust-title">Trust without surveillance</h2>
  <p>Prove what a service needs. Choose which identities to connect.</p>
  <section aria-label="Three independent choices">
    <article><h3>Sign in privately</h3><p>Pairwise identifiers keep unrelated services from being given a common account ID. They don’t prevent every kind of tracking.</p></article>
    <article><h3>Verify when needed</h3><p>Verification checks evidence about the person behind an account. It doesn’t automatically disclose their other identities.</p></article>
    <article><h3>Connect by choice</h3><p>Planned association controls will let you prove that selected identities belong together, privately or publicly, only when you choose.</p></article>
  </section>
  <a href="/privacy">Read about privacy and verification</a>
</section>

<section id="experience" class="editorial-row" aria-labelledby="experience-title">
  <article><h2 id="experience-title">Continue with Idun</h2><p>Choose Idun, sign in and check what the service is asking you to share. If it needs identity verification, that happens as a separate step.</p><p>You can try the steps in this demo without entering any details. The account system is an early version; we still need to complete and test a real AltID wallet exchange.</p><a href="/individuals">Idun for individuals</a><a href="/organisations">Idun for organisations</a></article>
  <IdentityDemo />
</section>

<section class="editorial-row" aria-labelledby="ecosystem-title">
  <article><h2 id="ecosystem-title">Shared sign-in.<br />Independent services.</h2><p>A newspaper, a community and an association could all offer Idun sign-in while keeping their own accounts, rules and relationships with the people who use them.</p><p>PDS hosting is another core part of Idun. The early hosting tools already exist; managing portable social identities from your Idun account is still being built. Sharing an account or a host must not publish a relationship between identities.</p><a href="/project#07-building-an-ecosystem">Read about connected services</a></article>
  <Architecture ecosystem />
</section>

<section class="technology-section" aria-labelledby="technology-title">
  <header><h2 id="technology-title">Built on open technology</h2></header>
  <dl>
    <dt>EUDI Wallets</dt><dd>A European framework for sharing identity credentials from a wallet. Support for more wallets is planned.</dd>
    <dt>AltID</dt><dd>Our first wallet integration, for Danish AltID. The code is experimental and still needs a real wallet test.</dd>
    <dt>OpenID Connect</dt><dd>The standard Idun uses to sign you in and share agreed information with a registered service.</dd>
    <dt>AT Protocol DID</dt><dd>A lasting identifier for a social identity, separate from a service’s pairwise sign-in identifier.</dd>
    <dt>PDS</dt><dd>The home for a social account and its data. We’re building on the idun-pds hosting toolkit, with self-service management still planned.</dd>
    <dt>ActivityPub</dt><dd>Another protocol for social applications. Connections between ActivityPub and AT Protocol need their own development.</dd>
  </dl>
  <nav aria-label="Technology resources"><a href="/technology">Code & documentation</a><a href="https://github.com/idun-org/eudi-verifier">eudi-verifier</a><a href="https://github.com/idun-org/altid">altid</a><a href="https://github.com/idun-org/idun">idun</a><a href="https://github.com/idun-org/idun-pds">idun-pds</a></nav>
</section>

<section class="participation" aria-labelledby="participate-title">
  <h2 id="participate-title">Help us build Idun</h2>
  <p>Run a community? Write software? Work on digital rights or public services? We’d like to hear what you need from a shared identity service and how you’d like to help.</p>
  <nav aria-label="Participate"><a href="/supporters">Support the initiative</a><a href="/organisations">Become a pilot partner</a><a href="/technology#open-source-projects">Help with the code</a><a href="/contact">Get in touch</a></nav>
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
  .sign-in-specimen { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; border-block: 1px solid var(--text); padding-block: 2.5rem; }
  .sign-in-specimen h2 { font-size: 1.5rem; }
  .sign-in-specimen p { max-inline-size: 35ch; margin-block: 1rem; font-size: 1.25rem; }
  .sign-in-specimen > section:last-child { justify-self: center; }
  .sign-in-specimen > section:last-child p { font-family: var(--interface-font); font-size: 0.75rem; text-align: center; }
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
  @media (max-width: 58rem) { .editorial-row { gap: 2.5rem; } .sign-in-specimen { gap: 2rem; } .technology-section header { gap: 2.5rem; } }
  @media (max-width: 44rem) { .introduction { padding-block: 3rem; } .sign-in-specimen, .editorial-row, .technology-section header { grid-template-columns: 1fr; gap: 2.5rem; } .sign-in-specimen > section:last-child { justify-self: start; } .editorial-row { padding-block: 3rem; } .privacy-section > section { grid-template-columns: 1fr; gap: 1rem; } .technology-section dl { grid-template-columns: 1fr; } dt { padding-block-end: 0.5rem; } dd { border: 0; padding-block-start: 0; } .participation nav { grid-template-columns: 1fr; } }
</style>
