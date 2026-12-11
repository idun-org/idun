<script lang="ts">
  import { authClient } from '#lib/auth-client.js'
  import { identityPath } from '#lib/identity-ui.js'
  import { untrack } from 'svelte'
  let { data } = $props()
  let failed = $state(false)
  let busy = $state(false)
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  $effect(() => {
    if (data.invalid || data.invalidRequest || !data.query) return
    untrack(() => { void resume() })
  })
  async function resume() {
    if (busy) return
    busy = true
    try {
      const result = await authClient.oauth2.continue({ postLogin: true, oauth_query: data.query })
      failed = !!result.error
    } catch { failed = true }
    finally { busy = false }
  }
</script>
<svelte:head><title>{t('Continue', 'Fortsæt')} · Idun</title></svelte:head>
<h1>{data.invalid || data.invalidRequest || failed ? t('Start sign-in again', 'Start login igen') : t('You’re signed in', 'Du er logget ind')}</h1>
{#if data.invalid || data.invalidRequest || failed}<p role="alert">{t('The application request expired or changed. Return to the application and choose Continue with Idun again.', 'Forespørgslen er udløbet eller ændret. Gå tilbage til tjenesten, og vælg Fortsæt med Idun igen.')}</p>
{:else}
  <p>{data.application?.requiresIdentity ? t('Next, we’ll check your identity verification and the permissions requested by the application.', 'Nu kontrollerer vi din identitetsbekræftelse og de tilladelser, som tjenesten beder om.') : t('Continue to review the permissions requested by the application.', 'Fortsæt for at se de tilladelser, som tjenesten beder om.')}</p>
  <button data-primary onclick={resume} disabled={busy}>{busy ? t('Continuing…', 'Fortsætter…') : t('Continue to', 'Fortsæt til')} {busy ? '' : data.application?.name ?? t('application', 'tjenesten')}</button>
{/if}
<p><a href={identityPath('/account', '', data.lang)}>{t('Your account', 'Din konto')}</a></p>
