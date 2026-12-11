<script lang="ts">
  import { page } from '$app/state'
  import { identityPath } from '#lib/identity-ui.js'
  let { children, data } = $props()
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  const links = [
    { path: '/admin', en: 'Overview', da: 'Overblik' },
    { path: '/admin/users', en: 'Accounts', da: 'Konti' },
    { path: '/admin/applications', en: 'Applications', da: 'Tjenester' },
    { path: '/admin/settings', en: 'Settings', da: 'Indstillinger' }
  ]
</script>
<section class="admin" aria-label={t('Administration', 'Administration')}>
  <nav aria-label={t('Administration', 'Administration')}>
    {#each links as link}
      <a href={identityPath(link.path, '', data.lang)} aria-current={(link.path === '/admin' ? page.url.pathname === link.path : page.url.pathname.startsWith(link.path)) ? 'page' : undefined}>{t(link.en, link.da)}</a>
    {/each}
  </nav>
  {@render children()}
  <footer><a href={identityPath('/account', '', data.lang)}>{t('Your account', 'Din konto')}</a><small>{t('Times shown in Copenhagen time.', 'Tidspunkter vises i københavnsk tid.')}</small></footer>
</section>
<style>
  .admin { min-inline-size: 0; font-family: var(--body-font); }
  nav { display: flex; flex-wrap: wrap; column-gap: 1.5rem; border-block-end: 1px solid var(--border); margin-block-end: 2rem; }
  nav a { min-block-size: 3rem; padding-block: 0.5rem; text-decoration: none; }
  nav a[aria-current], nav a:hover { text-decoration: underline; text-underline-offset: 0.5rem; }
  footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem; margin-block-start: 3rem; padding-block-start: 1.5rem; border-block-start: 1px solid var(--border); }
  .admin :global(h1) { font-size: clamp(1.75rem, 4vw, 2rem); font-weight: 400; letter-spacing: -0.025em; text-wrap: balance; }
  .admin :global(h2) { font-size: 1.25rem; font-weight: 500; }
  .admin :global(h3) { font-size: 1rem; font-weight: 500; margin: 0 0 0.5rem; }
  .admin :global(p) { max-inline-size: 68ch; }
  .admin :global(dl) { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0; margin: 0; }
  .admin :global(dt), .admin :global(dd) { padding-block: 0.75rem; border-block-end: 1px solid var(--border); }
  .admin :global(dd) { padding-inline-start: 1rem; margin: 0; font-variant-numeric: tabular-nums; }
  .admin :global(dd a) { display: inline-block; }
  .admin :global(ul[data-rows]) { list-style: none; margin: 0; padding: 0; }
  .admin :global(ul[data-rows] > li) { margin: 0; padding-block: 1.5rem; border-block-start: 1px solid var(--border); }
  .admin :global(ul[data-rows] > li > p:last-child) { margin-block-end: 0; }
  .admin :global(details) { margin-block: 1.5rem 0; }
  .admin :global(summary) { min-block-size: 2.75rem; }
  .admin :global(form) { margin-block: 1.5rem 0; }
  .admin :global(form + form) { margin-block-start: 2rem; }
  .admin :global(input[type='checkbox']) { inline-size: 1.25rem; min-block-size: 1.25rem; block-size: 1.25rem; padding: 0; margin: 0.25rem 0 0; accent-color: var(--text); }
  .admin :global(label:has(input[type='checkbox'])) { display: grid; grid-template-columns: 1.25rem minmax(0, 1fr); gap: 0.75rem; align-items: start; }
  .admin :global(button) { inline-size: fit-content; max-inline-size: 100%; }
  .admin :global([role='status']) { padding-block: 1rem; border-block: 1px solid var(--border); }
  .admin :global(time) { font-variant-numeric: tabular-nums; }
  .admin :global(code) { font-family: var(--interface-font); overflow-wrap: anywhere; }
  @media (max-width: 32rem) {
    nav { column-gap: 1rem; font-size: 0.875rem; }
    .admin :global(dl) { grid-template-columns: minmax(0, 1fr); }
    .admin :global(dt) { border: 0; padding-block: 0.75rem 0; }
    .admin :global(dd) { padding-inline-start: 0; padding-block: 0.25rem 0.75rem; }
    footer { flex-direction: column; }
  }
</style>
