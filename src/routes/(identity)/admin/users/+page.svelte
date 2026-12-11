<script lang="ts">
  import { identityPath } from '#lib/identity-ui.js'
  import { adminDate } from '#lib/admin-display.js'
  let { data } = $props()
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  const pageLink = (offset: number) => `/admin/users?${new URLSearchParams({ q: data.search, offset: String(offset), lang: data.lang })}`
</script>
<svelte:head><title>{t('Accounts', 'Konti')} · Idun administration</title></svelte:head>
<h1>{t('Accounts', 'Konti')}</h1>
<p>{t('Manage private owner accounts. Persona relationships and verification documents are not displayed here.', 'Administrér private ejerkonti. Personaforbindelser og bekræftelsesdokumenter vises ikke her.')}</p>
<form method="GET" action="/admin/users">
  <input type="hidden" name="lang" value={data.lang} />
  <label>{t('Search by name or email', 'Søg efter navn eller e-mail')}<input type="search" name="q" value={data.search} maxlength="100" /></label>
  <button type="submit">{t('Search accounts', 'Søg i konti')}</button>
</form>
<p><small>{data.total} {t('accounts found', 'konti fundet')}</small></p>
{#if data.users.length}
  <ul data-rows>{#each data.users as account (account.id)}
    <li>
      <h2><a href={identityPath(`/admin/users/${encodeURIComponent(account.id)}`, '', data.lang)}>{account.name}</a></h2>
      <p>{account.email}<br /><small>{account.banned ? t('Suspended', 'Suspenderet') : t('Active', 'Aktiv')} · {account.emailVerified ? t('Email verified', 'E-mail bekræftet') : t('Email unverified', 'E-mail ikke bekræftet')}{#if account.role?.split(',').includes('admin')} · {t('Administrator', 'Administrator')}{/if}</small></p>
      <small>{t('Created', 'Oprettet')} <time datetime={new Date(account.createdAt).toISOString()}>{adminDate(account.createdAt, data.lang)}</time></small>
    </li>
  {/each}</ul>
{:else}<p>{data.search ? t('No accounts match your search. Try another name or email.', 'Ingen konti matcher din søgning. Prøv et andet navn eller en anden e-mail.') : t('No private owner accounts are registered yet.', 'Ingen private ejerkonti er registreret endnu.')}</p>{/if}
<nav aria-label={t('Account result pages', 'Sider med kontoresultater')}>
  {#if data.offset > 0}<a href={pageLink(Math.max(0, data.offset - data.limit))}>{t('Previous', 'Forrige')}</a>{/if}
  {#if data.offset + data.limit < data.total}<a href={pageLink(data.offset + data.limit)}>{t('Next', 'Næste')}</a>{/if}
</nav>
<style>
  nav { display: flex; flex-wrap: wrap; gap: 1.5rem; margin-block-start: 1.5rem; }
  nav a { min-block-size: 2.75rem; padding-block: 0.5rem; }
</style>
