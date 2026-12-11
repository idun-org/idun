<script lang="ts">
  import { page } from '$app/state'
  import { authClient } from '#lib/auth-client.js'
  import { identityPath } from '#lib/identity-ui.js'

  let { data } = $props()
  let email = $state('')
  let password = $state('')
  let busy = $state(false)
  let requested = $state(false)
  let updated = $state(false)
  let message = $state('')
  const token = $derived(page.url.searchParams.get('token'))
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  const path = (route: string) => identityPath(route, data.continuationQuery, data.lang)

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    if (busy) return
    busy = true
    message = ''
    try {
      const result = token ? await authClient.resetPassword({ token, newPassword: password }) : await authClient.requestPasswordReset({ email, redirectTo: `${page.url.origin}${path('/auth/reset')}` })
      if (result.error) message = token
        ? t('This reset link could not be used. Request a new link and try again.', 'Dette nulstillingslink kunne ikke bruges. Bed om et nyt link, og prøv igen.')
        : t('The email could not be sent. Wait a minute and try again.', 'E-mailen kunne ikke sendes. Vent et minut, og prøv igen.')
      else if (token) {
        updated = true
        password = ''
        window.history.replaceState({}, '', path('/auth/reset'))
      } else requested = true
    } catch { message = t('We could not connect to Idun. Please try again.', 'Vi kunne ikke oprette forbindelse til Idun. Prøv igen.') }
    finally { busy = false }
  }
</script>

<svelte:head><title>{t('Reset password', 'Nulstil adgangskode')} · Idun</title></svelte:head>
{#if data.invalidRequest}<p role="alert">{t('The application request expired. You can still reset your password, then start sign-in again from the application.', 'Forespørgslen fra tjenesten er udløbet. Du kan stadig nulstille din adgangskode og derefter starte login igen fra tjenesten.')}</p>{/if}
{#if updated}
  <h1>{t('Your password is updated', 'Din adgangskode er opdateret')}</h1>
  <p role="status">{t('You can now sign in with your new password.', 'Du kan nu logge ind med din nye adgangskode.')}</p>
{:else if requested}
  <h1>{t('Check your email', 'Tjek din e-mail')}</h1>
  <p role="status">{t('If an account exists for', 'Hvis der findes en konto til')} <strong>{email}</strong>, {t('a password reset link is on its way.', 'er et nulstillingslink på vej.')}</p>
  <p>{t('Check your spam folder too. Open the link to choose a new password.', 'Tjek også din spammappe. Åbn linket for at vælge en ny adgangskode.')}</p>
  <button onclick={() => requested = false}>{t('Request another link', 'Bed om et nyt link')}</button>
{:else}
  <h1>{token ? t('Choose a new password', 'Vælg en ny adgangskode') : t('Reset your password', 'Nulstil din adgangskode')}</h1>
  <p>{token ? t('Use at least 12 characters for your new password.', 'Brug mindst 12 tegn til din nye adgangskode.') : t('Enter the email address for your Idun account. We’ll send you a reset link.', 'Indtast e-mailadressen til din Idun-konto. Vi sender et nulstillingslink.')}</p>
  {#if page.url.searchParams.has('error')}<p role="alert">{t('This reset link has expired or could not be used. Request a new link below.', 'Dette nulstillingslink er udløbet eller kunne ikke bruges. Bed om et nyt link nedenfor.')}</p>{/if}
  {#if !data.configured || (!token && !data.mailAvailable)}<p role="status">{t('Password recovery is temporarily unavailable. Please try again later.', 'Gendannelse af adgangskode er midlertidigt utilgængelig. Prøv igen senere.')}</p>{/if}
  {#if message}<p role="alert">{message}</p>{/if}
  <form method="POST" onsubmit={submit} aria-busy={busy}>
    {#if token}<label>{t('New password', 'Ny adgangskode')}<input name="password" type="password" bind:value={password} minlength="12" maxlength="128" autocomplete="new-password" required /></label>
    {:else}<label>{t('Email', 'E-mail')}<input name="email" type="email" bind:value={email} autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" required /></label>{/if}
    <button type="submit" disabled={busy || !data.configured || (!token && !data.mailAvailable)}>{busy ? t('Please wait…', 'Vent…') : token ? t('Save new password', 'Gem ny adgangskode') : t('Send reset link', 'Send nulstillingslink')}</button>
  </form>
  {#if token && message}<p><a href={path('/auth/reset')}>{t('Request a new reset link', 'Bed om et nyt nulstillingslink')}</a></p>{/if}
{/if}
<p><a href={path('/sign-in')}>{t('Back to sign in', 'Tilbage til login')}</a></p>
