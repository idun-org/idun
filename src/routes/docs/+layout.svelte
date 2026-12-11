<script lang="ts">
  import { page } from '$app/state'
  let { children } = $props()
</script>

<section class="docs-shell">
  <aside>
    <nav aria-label="Documentation">
      <a href="/docs" aria-current={page.url.pathname === '/docs' ? 'page' : undefined}>Docs</a>
      <a href="/docs/badge" aria-current={page.url.pathname === '/docs/badge' ? 'page' : undefined}>Badge</a>
    </nav>
    <a href="/technology">How Idun works</a>
  </aside>
  <article>{@render children()}</article>
</section>

<style>
  section { display: grid; grid-template-columns: 12rem minmax(0, 1fr); gap: 3rem; padding-block: 3rem 4rem; }
  aside { font-size: 0.875rem; }
  nav { display: grid; gap: 0.25rem; padding-block-end: 1.5rem; border-block-end: 1px solid var(--border); margin-block-end: 1rem; }
  a { display: flex; align-items: center; min-block-size: 2.75rem; text-decoration: none; }
  nav a:first-child { font-weight: 600; }
  nav a + a { padding-inline-start: 1rem; }
  a[aria-current], a:hover { text-decoration: underline; text-underline-offset: 0.3em; }
  article { min-inline-size: 0; }
  article :global(h1) { font-size: 2.5rem; line-height: 1.2; letter-spacing: -0.035em; font-weight: 400; margin: 0 0 1.25rem; text-wrap: balance; }
  article :global(h2) { font-size: 1.5rem; line-height: 1.35; letter-spacing: -0.025em; font-weight: 400; margin: 0 0 1rem; }
  article :global(p) { max-inline-size: 68ch; }
  article :global(header > p) { font-family: var(--editorial-font); font-size: 1.5rem; line-height: 1.5; margin: 0; }
  @media (max-width: 62rem) { section { grid-template-columns: 10rem minmax(0, 1fr); gap: 2rem; } }
  @media (max-width: 48rem) { section { grid-template-columns: minmax(0, 1fr); gap: 2rem; padding-block-start: 1.5rem; } aside { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 2rem; border-block-end: 1px solid var(--border); padding-block-end: 1rem; } nav { display: flex; gap: 1.5rem; padding: 0; border: 0; margin: 0; } nav a + a { padding: 0; } article :global(h1) { font-size: 2rem; } }
</style>
