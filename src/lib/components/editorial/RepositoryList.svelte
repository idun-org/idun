<script lang="ts">
  const repositories = [
    { name: 'eudi-verifier', description: 'Checks supported mdoc credentials presented by a wallet, including encrypted responses and presentation sessions.', purpose: 'Generic verification library', status: 'Experimental', licence: 'Not yet specified' },
    { name: 'altid', description: 'Connects Idun to Danish AltID: builds signed requests, handles certificates and opens the wallet on the same device.', purpose: 'Danish wallet adapter', status: 'Experimental', licence: 'Not yet specified' },
    { name: 'idun', description: 'The website and account service, including sign-in, account settings, permissions and a reusable client package.', purpose: 'Accounts & client integration', status: 'Proof of concept', licence: 'Not yet specified' },
    { name: 'idun-pds', description: 'Tools for running the official AT Protocol Personal Data Server. You can use them without the hosted Idun account service.', purpose: 'Personal Data Server operations', status: 'Early toolkit', licence: 'AGPL-3.0-only · Dependencies have their own licences' }
  ]
</script>

<section aria-label="Source repositories">
  {#each repositories as repo}
    <article>
      <header><h3><a href={`https://github.com/idun-org/${repo.name}`}>{repo.name}</a></h3><span>{repo.status}</span></header>
      <p>{repo.description}</p>
      <dl><dt>Role</dt><dd>{repo.purpose}</dd><dt>Language</dt><dd>TypeScript</dd><dt>Licence</dt><dd>{repo.licence}</dd></dl>
      <nav aria-label={`${repo.name} links`}><a href={`https://github.com/idun-org/${repo.name}`}>Source</a><a href={`https://github.com/idun-org/${repo.name}#readme`}>README</a></nav>
    </article>
  {/each}
</section>

<style>
  section { display: grid; grid-auto-rows: 1fr; }
  header span, dl { font-family: var(--interface-font); }
  article { padding-block: 1.75rem; border-block-start: 1px solid var(--border); }
  header { display: flex; justify-content: space-between; gap: 1rem; align-items: baseline; flex-wrap: wrap; }
  h3 { margin: 0; font-size: 1.25rem; font-weight: 500; }
  header span, dl, nav { font-size: 0.875rem; }
  p { font-family: var(--editorial-font); font-size: 1.25rem; line-height: 1.55; margin: 1rem 0; max-inline-size: 65ch; }
  dl { display: grid; grid-template-columns: 5rem 1fr; gap: 0.5rem 1rem; }
  dd { margin: 0; }
  nav { display: flex; gap: 1.5rem; margin-block-start: 1.25rem; }
</style>
