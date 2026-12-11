<script lang="ts">
  import '@fontsource/inter/400.css'
  import '@fontsource/inter/600.css'
  import { page } from '$app/state'
  import ExperienceLink from '#lib/components/ExperienceLink.svelte'
  let { children, data } = $props()
  function languageLink(lang: string) {
    const query = new URLSearchParams(page.url.search)
    query.set('lang', lang)
    return `${page.url.pathname}?${query}`
  }
</script>

<article class="identity" lang={data.lang} data-signed-in={data.experience.signedIn || undefined} data-admin={page.url.pathname === '/admin' || page.url.pathname.startsWith('/admin/') || undefined}>
  <header>
    <a href="/" aria-label="Idun">Idun</a>
    <nav aria-label={data.lang === 'da' ? 'Sprog' : 'Language'}>
      <a href={languageLink('da')} aria-current={data.lang === 'da' ? 'true' : undefined}>Dansk</a>
      <a href={languageLink('en')} aria-current={data.lang === 'en' ? 'true' : undefined}>English</a>
    </nav>
    {#if data.experience.signedIn}<ExperienceLink experience={data.experience} lang={data.lang} />{/if}
  </header>
  {#if data.environment === 'test'}<aside>{data.lang === 'da' ? 'Testmiljø · Testbekræftelser gælder ikke i produktion' : 'Test environment · Test verifications are not valid in production'}</aside>{/if}
  <noscript><p>{data.lang === 'da' ? 'JavaScript skal være aktiveret for at logge ind og åbne AltID.' : 'JavaScript must be enabled to sign in and open AltID.'}</p></noscript>
  {#if data.application && !page.route.id?.endsWith('/consent')}<p>{data.lang === 'da' ? 'Du fortsætter til' : 'You’re continuing to'} <strong>{data.application.name}</strong> <small>({data.application.host})</small></p>{/if}
  {@render children()}
</article>

<style>
  article { max-inline-size: 36rem; margin-inline: auto; }
  article[data-signed-in] { font-family: var(--body-font); }
  article[data-admin] { max-inline-size: 52rem; }
  header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-block-end: 2rem; }
  article[data-signed-in] > header { display: grid; grid-template-columns: 1fr auto auto; }
  header > a { font-family: var(--interface-font); font-size: 2rem; font-weight: 500; text-decoration: none; }
  nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); font-size: 0.875rem; }
  nav a { display: flex; align-items: center; justify-content: center; min-block-size: 3rem; padding: 0.5rem 0.75rem; border: 1px solid var(--border); border-radius: 0; color: var(--text); background: var(--bg); text-decoration: none; }
  nav a + a { border-inline-start: 0; }
  nav a[aria-current] { color: var(--bg); background: var(--text); }
  nav a:focus-visible { position: relative; z-index: 1; }
  aside { font-size: 0.875rem; border-block: 1px solid var(--border); padding-block: 0.75rem; margin-block-end: 2rem; }
  .identity :global(h1) { font-size: 2rem; line-height: 1.25; font-weight: 500; margin: 0 0 1rem; text-wrap: balance; }
  .identity :global(h2) { font-size: 1.125rem; font-weight: 500; margin: 0 0 0.75rem; }
  .identity :global(p) { margin: 0 0 1.5rem; }
  .identity :global(p), .identity :global(li), .identity :global(button), .identity :global(a) { overflow-wrap: anywhere; }
  .identity :global(form) { display: grid; gap: 1rem; margin-block: 1.5rem; }
  .identity :global(label) { display: grid; gap: 0.5rem; }
  .identity :global(input), .identity :global(button), .identity :global(select) { font: inherit; color: var(--text); background: var(--bg); padding: 0.75rem 1rem; border: 1px solid var(--border); border-radius: 0; min-block-size: 3rem; inline-size: 100%; }
  .identity :global(button) { cursor: pointer; }
  .identity :global(button[type='submit']), .identity :global(button[data-primary]) { color: var(--bg); background: var(--text); }
  .identity :global(button:disabled) { opacity: 0.55; cursor: not-allowed; }
  .identity :global([aria-busy='true'] button:disabled) { cursor: wait; }
  .identity :global(button:hover:not(:disabled)) { text-decoration: underline; text-underline-offset: 0.25em; }
  .identity :global(:focus-visible) { outline: 0.125rem solid var(--text); outline-offset: 0.25rem; }
  .identity :global(input) { caret-color: var(--text); }
  .identity :global(input), .identity :global(fieldset) { min-inline-size: 0; }
  .identity :global(input:read-only) { border-style: dashed; }
  .identity :global(ul), .identity :global(ol) { padding-inline-start: 1.5rem; margin-block: 0 1.5rem; }
  .identity :global(li + li) { margin-block-start: 0.75rem; }
  .identity :global(details) { margin-block: 1.5rem; }
  .identity :global(summary) { cursor: pointer; padding-block: 0.5rem; }
  .identity :global(details[open] summary) { margin-block-end: 0.75rem; }
  .identity :global([data-actions]) { display: grid; gap: 0.75rem; margin-block: 1.5rem; }
  .identity :global(section + section) { margin-block-start: 2rem; padding-block-start: 2rem; border-block-start: 1px solid var(--border); }
  .identity :global([role='alert']) { border: 1px solid var(--border); padding: 1rem; }
  .identity :global(dl) { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem 1rem; overflow-wrap: anywhere; }
  .identity :global(dd) { margin: 0; }
  .identity :global(small) { font-size: 0.875rem; }
  .identity :global(a) { text-underline-offset: 0.2em; }
  article[data-signed-in] :global(code), article[data-signed-in] :global(pre) { font-family: var(--interface-font); }
  @media (max-width: 32rem) { .identity :global(dl) { grid-template-columns: 1fr; gap: 0.25rem; } .identity :global(dd + dt) { margin-block-start: 0.75rem; } }
  @media (max-width: 32rem) { article[data-signed-in] > header { grid-template-columns: 1fr auto; } article[data-signed-in] > header > nav { grid-row: 2; grid-column: 1 / -1; justify-self: end; } }
  @media (max-width: 24rem) { header { flex-wrap: wrap; } }
</style>
