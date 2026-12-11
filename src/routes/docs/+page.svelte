<script lang="ts">
  import PageMeta from '#lib/components/editorial/PageMeta.svelte'
  import IdunBadge from '#lib/components/docs/IdunBadge.svelte'
  import { defaultBadgeTheme } from '#lib/badge.js'
  let pageTheme = $state<'black' | 'white'>('white')
  $effect(() => { pageTheme = defaultBadgeTheme() })
</script>

<PageMeta title="Docs" description="Badges and practical resources for using Idun on your website." path="/docs" />

<header>
  <h1>Docs</h1>
  <p>Resources for bringing Idun to your website.</p>
</header>

<section>
  <h2>Continue with Idun badge</h2>
  <p>Choose a badge that fits your site. Four sizes, two colour options and corners from 8px to a pill shape.</p>
  <figure aria-label="Continue with Idun badge examples">
    <p data-theme={pageTheme}><IdunBadge theme={pageTheme} /></p>
    <p data-theme={pageTheme === 'white' ? 'black' : 'white'}><IdunBadge theme={pageTheme === 'white' ? 'black' : 'white'} radius={20} /></p>
  </figure>
  <a href="/docs/badge">Choose your badge</a>
</section>

<section>
  <h2>Working with Idun</h2>
  <p>Read about the account provider, wallet verification and social identity hosting, or talk to us about trying an integration.</p>
  <nav aria-label="Developer resources">
    <a href="/technology">How Idun works</a>
    <a href="https://github.com/idun-org/idun">Source code</a>
    <a href="/contact">Get in touch</a>
  </nav>
</section>

<style>
  section { border-block-start: 1px solid var(--border); margin-block-start: 2.5rem; padding-block-start: 2rem; }
  p { font-family: var(--editorial-font); font-size: 1.25rem; line-height: 1.55; margin: 0 0 1.5rem; }
  figure { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: 1.5rem; margin: 2rem 0; }
  figure p { display: flex; align-items: center; justify-content: center; min-inline-size: 0; min-block-size: 7rem; margin: 0; padding: 1.5rem 1rem; }
  [data-theme='white'] { background: #000; }
  [data-theme='black'] { background: #fff; }
  a { display: inline-flex; align-items: center; min-block-size: 2.75rem; font-size: 0.875rem; }
  nav { display: flex; flex-wrap: wrap; gap: 0.5rem 2rem; }
</style>
