<script lang="ts">
  import { identityPath } from '#lib/identity-ui.js'
  import { adminBytes, adminDate } from '#lib/admin-display.js'
  let { data } = $props()
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  const labels = {
    'admin.granted': ['Administrator access granted', 'Administratoradgang givet'],
    'account.suspend': ['Account suspended', 'Konto suspenderet'],
    'account.resume': ['Account restored', 'Konto genåbnet'],
    'account.revoke-all': ['Account sessions revoked', 'Kontosessioner tilbagekaldt'],
    'account.revoke-session': ['Session revoked', 'Session tilbagekaldt'],
    'registration.opened': ['Registration opened', 'Registrering åbnet'],
    'registration.closed': ['Registration closed', 'Registrering lukket']
  } as Record<string, [string, string]>
  let snapshot = $derived(data.operations.snapshot)
</script>
<svelte:head><title>{t('Overview', 'Overblik')} · Idun administration</title></svelte:head>
<h1>{t('Idun overview', 'Overblik over Idun')}</h1>
<p>{t('Service health, accounts and recent administrative changes.', 'Driftsstatus, konti og seneste administrative ændringer.')}</p>
<p><small>{t('Checked', 'Kontrolleret')} <time datetime={data.checkedAt}>{adminDate(data.checkedAt, data.lang)}</time></small></p>
<section>
  <h2>{t('Service health', 'Driftsstatus')}</h2>
  <dl>
    <dt>{t('Idun database', 'Idun-database')}</dt><dd>{t('Connected', 'Forbundet')}</dd>
    <dt>{t('PDS monitoring', 'PDS-overvågning')}</dt><dd>{data.operations.state === 'ok' ? t('Checks passed', 'Kontroller bestået') : data.operations.state === 'unconfigured' ? t('Not connected', 'Ikke forbundet') : data.operations.state === 'stale' ? t('Status is outdated', 'Status er forældet') : data.operations.state === 'attention' ? t('Needs attention', 'Kræver opmærksomhed') : t('Unavailable', 'Utilgængelig')}</dd>
  </dl>
  {#if data.operations.state === 'unconfigured'}<p>{t('Connect the read-only PDS status feed to see backup and storage health here.', 'Forbind PDS-serverens skrivebeskyttede statuskilde for at se backup- og lagerstatus her.')} <a href={identityPath('/admin/settings', '', data.lang)}>{t('View settings', 'Se indstillinger')}</a></p>{/if}
  {#if data.operations.state === 'unavailable'}<p role="alert">{t('The PDS status feed could not be reached. Check the connection and refresh this page.', 'PDS-statuskilden kunne ikke nås. Kontrollér forbindelsen, og genindlæs siden.')}</p>{/if}
  {#if data.operations.state === 'stale'}<p role="alert">{t('The PDS has not published a recent status. These readings do not confirm its current health.', 'PDS-serveren har ikke offentliggjort en ny status. Målingerne bekræfter ikke dens aktuelle tilstand.')}</p>{/if}
  {#if data.operations.state === 'attention'}<p role="alert">{t('A PDS check needs attention. Inspect the readings below and the operational alert email.', 'En PDS-kontrol kræver opmærksomhed. Se målingerne nedenfor og driftsmailen.')}</p>{/if}
  {#if snapshot}
    <dl>
      <dt>{t('Scheduled checks', 'Planlagte kontroller')}</dt><dd>{snapshot.checksPassed ? t('Passed', 'Bestået') : t('Needs attention', 'Kræver opmærksomhed')}</dd>
      <dt>{t('PDS responding', 'PDS svarer')}</dt><dd>{snapshot.healthy ? t('Yes', 'Ja') : t('No', 'Nej')}</dd>
      <dt>{t('Latest consistent backup', 'Seneste konsistente backup')}</dt><dd><time datetime={snapshot.backup.createdAt}>{adminDate(snapshot.backup.createdAt, data.lang)}</time></dd>
      <dt>{t('Off-server copy verified', 'Ekstern kopi verificeret')}</dt><dd><time datetime={snapshot.backup.verifiedAt}>{adminDate(snapshot.backup.verifiedAt, data.lang)}</time></dd>
      <dt>{t('Backup storage', 'Backuplager')}</dt><dd>{adminBytes(snapshot.storage.bytes, data.lang)} · {snapshot.storage.objects} {t('objects, including old versions', 'objekter, inklusive gamle versioner')}</dd>
      <dt>{t('Backup location', 'Backupplacering')}</dt><dd>{snapshot.storage.bucket} · {snapshot.storage.region}</dd>
      <dt>{t('Server disk used', 'Brugt serverdisk')}</dt><dd>{snapshot.disk.usedPercent.toFixed(1)}%</dd>
      <dt>{t('TLS certificate expires', 'TLS-certifikat udløber')}</dt><dd>{#if snapshot.tls.expiresAt}<time datetime={snapshot.tls.expiresAt}>{adminDate(snapshot.tls.expiresAt, data.lang)}</time>{:else}{t('Unavailable', 'Utilgængelig')}{/if}</dd>
      <dt>{t('Failure alerts', 'Fejlalarmer')}</dt><dd>{snapshot.alertsConfigured ? t('Configured', 'Konfigureret') : t('Not configured', 'Ikke konfigureret')}</dd>
      <dt>{t('PDS readings published', 'PDS-målinger offentliggjort')}</dt><dd><time datetime={snapshot.generatedAt}>{adminDate(snapshot.generatedAt, data.lang)}</time></dd>
    </dl>
  {/if}
</section>
<section>
  <h2>{t('Accounts and applications', 'Konti og tjenester')}</h2>
  <dl>
    <dt>{t('Private owner accounts', 'Private ejerkonti')}</dt><dd>{data.accounts}</dd>
    <dt>{t('Active owner sessions', 'Aktive ejersessioner')}</dt><dd>{data.activeSessions}</dd>
    <dt>{t('Registered applications', 'Registrerede tjenester')}</dt><dd>{data.applications}</dd>
    <dt>{t('Connected social identities', 'Forbundne sociale identiteter')}</dt><dd>{data.socialIdentities}</dd>
  </dl>
  {#if data.uncertainOperations}<p role="alert">{data.uncertainOperations} {t('social account operations need review. Their outcome is uncertain; do not retry account creation blindly.', 'sociale kontooperationer kræver gennemgang. Udfaldet er usikkert. Gentag ikke kontooprettelse uden at kontrollere resultatet.')}</p>{/if}
  <p><a href={identityPath('/admin/users', '', data.lang)}>{t('Manage accounts', 'Administrér konti')}</a></p>
</section>
<section>
  <h2>{t('Recent administrative changes', 'Seneste administrative ændringer')}</h2>
  {#if data.audit.length}
    <ul data-rows>{#each data.audit as event (event.id)}
      <li><strong>{labels[event.action] ? t(...labels[event.action]) : t('Administrative change', 'Administrativ ændring')}</strong><br /><small><time datetime={new Date(event.createdAt).toISOString()}>{adminDate(event.createdAt, data.lang)}</time> · {event.status === 'applied' ? t('Applied', 'Udført') : event.status === 'started' ? t('Outcome needs review', 'Udfald kræver gennemgang') : t('Failed; check the resulting state', 'Mislykkedes. Kontrollér den resulterende tilstand')}</small></li>
    {/each}</ul>
  {:else}<p>{t('No administrative changes recorded yet.', 'Ingen administrative ændringer er registreret endnu.')}</p>{/if}
</section>
