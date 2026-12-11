<script lang="ts">
  let { data } = $props()
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
</script>
<svelte:head><title>{t('Applications', 'Tjenester')} · Idun administration</title></svelte:head>
<h1>{t('Applications', 'Tjenester')}</h1>
<p>{t('Registered sign-in clients and their privacy settings. Client secrets and individual consent records are not displayed.', 'Registrerede login-klienter og deres privatlivsindstillinger. Klienthemmeligheder og individuelle samtykker vises ikke.')}</p>
{#if data.applications.length}
  <ul data-rows>{#each data.applications as application (application.id)}
    <li><h2>{application.name ?? t('Unnamed application', 'Unavngiven tjeneste')}</h2>
      <dl>
        <dt>{t('Status', 'Status')}</dt><dd>{application.disabled ? t('Disabled', 'Deaktiveret') : t('Enabled', 'Aktiveret')}</dd>
        <dt>{t('Separate identifiers', 'Adskilte identifikatorer')}</dt><dd>{application.subjectType === 'pairwise' ? t('Pairwise', 'Parvise') : t('Needs review', 'Kræver gennemgang')}</dd>
        <dt>PKCE</dt><dd>{application.requirePKCE ? t('Required', 'Påkrævet') : t('Needs review', 'Kræver gennemgang')}</dd>
        <dt>{t('Explicit consent', 'Udtrykkeligt samtykke')}</dt><dd>{application.skipConsent === false ? t('Required', 'Påkrævet') : t('Needs review', 'Kræver gennemgang')}</dd>
        <dt>{t('Callback addresses', 'Callback-adresser')}</dt><dd>{#each application.redirectUris as uri}<code>{uri}</code><br />{/each}</dd>
      </dl>
    </li>
  {/each}</ul>
{:else}<p>{t('No applications are registered yet. Registration remains an operator task so client secrets are handled privately.', 'Ingen tjenester er registreret endnu. Registrering foretages af operatøren, så klienthemmeligheder håndteres privat.')}</p>{/if}
