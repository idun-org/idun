<script lang="ts">
  import { page } from '$app/state'
  import { identityPath } from '#lib/identity-ui.js'
  const lang = $derived(page.data.lang === 'da' ? 'da' : 'en')
  const t = (en: string, da: string) => lang === 'da' ? da : en
</script>

<svelte:head><title>{t('Unable to continue', 'Kan ikke fortsætte')} · Idun</title></svelte:head>
<h1>{page.status >= 500 ? t('Idun is temporarily unavailable', 'Idun er midlertidigt utilgængelig') : t('This request cannot continue', 'Denne forespørgsel kan ikke fortsætte')}</h1>
<p role="alert">{page.status >= 500 ? t('We could not load this page. Please try again later.', 'Vi kunne ikke indlæse siden. Prøv igen senere.') : t('The request may have expired or changed. Return to the application and choose Continue with Idun again.', 'Forespørgslen kan være udløbet eller ændret. Gå tilbage til tjenesten, og vælg Fortsæt med Idun igen.')}</p>
<p><a href={identityPath('/account', '', lang)}>{t('Go to your Idun account', 'Gå til din Idun-konto')}</a></p>
