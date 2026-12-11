<script lang="ts">
  import { authClient } from '#lib/auth-client.js'
  import { permissionDescriptions as descriptions } from '#lib/identity-ui.js'
  let { data } = $props()
  let busy = $state(false)
  let failed = $state(false)
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  async function consent(accept: boolean) {
    if (busy) return
    busy = true
    try {
      const result = await authClient.oauth2.consent({ accept, oauth_query: data.query })
      failed = !!result.error
    } catch { failed = true }
    finally { busy = false }
  }
</script>
<svelte:head><title>{t('Application permissions', 'Tjenestens tilladelser')} · Idun</title></svelte:head>
<h1>{t('Allow', 'Giv')} {data.applicationName} {t('to connect?', 'adgang?')}</h1>
<p>{data.host} {t('is asking to connect to your Idun account.', 'beder om at oprette forbindelse til din Idun-konto.')}</p>
<p>{t('Signed in as', 'Logget ind som')} <strong>{data.accountEmail}</strong>.</p>
<ul>{#each data.scopes as scope}<li>{descriptions[scope] ? t(...descriptions[scope]) : scope}</li>{/each}</ul>
{#if data.scopes.includes('idun:identity')}<p>{t('Idun shares its verification status. Your original AltID proof and CPR number are never shared with the application.', 'Idun deler sin bekræftelsesstatus. Dit originale AltID-bevis og CPR-nummer deles aldrig med tjenesten.')}</p>{/if}
<p>{t('You can disconnect this application from your Idun account later.', 'Du kan senere fjerne forbindelsen fra din Idun-konto.')}</p>
{#if failed}<p role="alert">{t('Authorization failed or expired. Start again from the application.', 'Godkendelsen mislykkedes eller udløb. Start igen fra tjenesten.')}</p>{/if}
<form method="POST" aria-busy={busy} onsubmit={(event) => { event.preventDefault()
    consent(true) }}>
  <button type="submit" disabled={busy}>{busy ? t('Continuing…', 'Fortsætter…') : t('Allow and continue', 'Tillad og fortsæt')}</button>
  <button type="button" onclick={() => consent(false)} disabled={busy}>{t('Decline and return', 'Afvis og gå tilbage')}</button>
</form>
