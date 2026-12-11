<script lang="ts">
  import { page } from '$app/state'
  import { authClient } from '#lib/auth-client.js'
  import { identityPath, type IdentityLanguage } from '#lib/identity-ui.js'

  let { create = false, lang = 'en', configured = false, mailAvailable = false, query = '', invalidRequest = false } : { create?: boolean, lang?: IdentityLanguage, configured?: boolean, mailAvailable?: boolean, query?: string, invalidRequest?: boolean } = $props()
  let email = $state('')
  let password = $state('')
  let name = $state('')
  let useEmailLink = $state(false)
  let busy = $state(false)
  let sent = $state<'verify' | 'sign-in' | null>(null)
  let sentTo = $state('')
  let message = $state('')
  const t = (en: string, da: string) => lang === 'da' ? da : en
  const path = (route: string) => identityPath(route, query, lang)
  const resume = () => `${page.url.origin}${path('/auth/resume')}`

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    if (busy || !configured || invalidRequest) return
    busy = true
    message = ''
    try {
      const result = useEmailLink
        ? await authClient.signIn.magicLink({ email, name: name || undefined, callbackURL: resume(), errorCallbackURL: `${page.url.origin}${path('/sign-in')}` })
        : create
          ? await authClient.signUp.email({ email, password, name, callbackURL: resume() })
          : await authClient.signIn.email({ email, password, callbackURL: resume() })
      if (result.error) {
        message = result.error.status === 429
          ? t('Too many attempts. Wait a minute before trying again.', 'For mange forsøg. Vent et minut, før du prøver igen.')
          : useEmailLink
            ? t('The email could not be sent. Please try again.', 'E-mailen kunne ikke sendes. Prøv igen.')
            : create
              ? t('The account could not be created. Try signing in or use an email link.', 'Kontoen kunne ikke oprettes. Prøv at logge ind, eller brug et loginlink.')
              : t('Check your email and password. If your email is not confirmed, use a sign-in link instead.', 'Kontrollér din e-mail og adgangskode. Hvis din e-mail ikke er bekræftet, kan du bruge et loginlink i stedet.')
      } else if (useEmailLink || create) {
        sentTo = email
        sent = useEmailLink ? 'sign-in' : 'verify'
        password = ''
      } else if (!(result.data && 'redirect' in result.data && result.data.redirect)) window.location.assign(resume())
    } catch { message = t('We could not connect to Idun. Your details are still here; please try again.', 'Vi kunne ikke oprette forbindelse til Idun. Dine oplysninger er bevaret. Prøv igen.') }
    finally { busy = false }
  }

  function changeMethod() {
    useEmailLink = !useEmailLink
    message = ''
  }
</script>

<svelte:head><title>{create ? t('Create account', 'Opret konto') : t('Sign in', 'Log ind')} · Idun</title></svelte:head>
{#if invalidRequest}
  <h1>{t('Start again from the application', 'Start igen fra tjenesten')}</h1>
  <p role="alert">{t('The sign-in request expired or changed. Return to the application and choose Continue with Idun again.', 'Loginanmodningen er udløbet eller ændret. Gå tilbage til tjenesten, og vælg Fortsæt med Idun igen.')}</p>
  <p><a href={identityPath('/sign-in', '', lang)}>{t('Sign in to your Idun account', 'Log ind på din Idun-konto')}</a></p>
{:else if sent}
  <h1>{sent === 'verify' ? t('Confirm your email', 'Bekræft din e-mail') : t('Check your email', 'Tjek din e-mail')}</h1>
  <p role="status">{t('If we can send to this address, a link will arrive shortly:', 'Hvis vi kan sende til adressen, modtager du snart et link:')} <strong>{sentTo}</strong></p>
  <p>{sent === 'verify' ? t('Open the confirmation link in this browser to finish creating your account and continue. The link expires after 10 minutes.', 'Åbn bekræftelseslinket i denne browser for at oprette din konto og fortsætte. Linket udløber efter 10 minutter.') : t('Open the sign-in link in this browser to continue. The link expires after 10 minutes and can be used once.', 'Åbn loginlinket i denne browser for at fortsætte. Linket udløber efter 10 minutter og kan bruges én gang.')}</p>
  <details>
    <summary>{t('No email yet?', 'Har du ikke modtaget en e-mail?')}</summary>
    <p>{t('Check your spam folder and the address above. If the link expires, request a new sign-in link.', 'Tjek din spammappe og adressen ovenfor. Hvis linket udløber, kan du bede om et nyt loginlink.')}</p>
  </details>
  <nav data-actions aria-label={t('Email options', 'E-mailmuligheder')}>
    <a href={path('/auth/resume')}>{t('I’ve opened the link — continue', 'Jeg har åbnet linket – fortsæt')}</a>
    <button type="button" onclick={() => { sent = null
      useEmailLink = true }}>{t('Request another link', 'Bed om et nyt link')}</button>
    <a href={path('/sign-in')}>{t('Back to sign in', 'Tilbage til login')}</a>
  </nav>
{:else}
  <h1>{create ? t('Create your Idun account', 'Opret din Idun-konto') : t('Sign in to Idun', 'Log ind på Idun')}</h1>
  <p class={create ? undefined : 'balanced'}>{create ? t('Use your Idun account with the applications you choose. You can verify your identity with AltID afterwards.', 'Brug din Idun-konto i de tjenester, du vælger. Du kan bekræfte din identitet med AltID bagefter.') : t('Sign in with your email and password, or ask for an email link.', 'Log ind med din e-mail og adgangskode, eller få tilsendt et loginlink.')}</p>
  {#if !configured}<p role="status">{t('Sign-in is temporarily unavailable. Please try again later.', 'Login er midlertidigt utilgængeligt. Prøv igen senere.')}</p>{/if}
  {#if configured && !mailAvailable}<p role="status">{t('Email delivery is unavailable. You can still sign in to an existing account with your password.', 'E-mail er ikke tilgængelig. Du kan stadig logge ind på en eksisterende konto med din adgangskode.')}</p>{/if}
  {#if page.url.searchParams.has('error')}<p role="alert">{t('This email link could not be used. It may have expired or already been opened. Request a new sign-in link.', 'Dette e-maillink kunne ikke bruges. Det kan være udløbet eller allerede brugt. Bed om et nyt loginlink.')}</p>{/if}
  {#if message}<p role="alert">{message}</p>{/if}
  <form method="POST" onsubmit={submit} aria-busy={busy}>
    {#if create}<label>{t('Display name', 'Visningsnavn')}<input name="name" bind:value={name} autocomplete="name" maxlength="100" required /></label>{/if}
    <label>{t('Email', 'E-mail')}<input name="email" type="email" bind:value={email} autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" required /></label>
    {#if !useEmailLink}
      <label>{t('Password', 'Adgangskode')}<input name="password" type="password" bind:value={password} autocomplete={create ? 'new-password' : 'current-password'} minlength={create ? 12 : undefined} maxlength="128" aria-describedby={create ? 'password-help' : undefined} required /></label>
      {#if create}<small id="password-help">{t('At least 12 characters. We’ll email you a link to confirm your address.', 'Mindst 12 tegn. Vi sender et link, så du kan bekræfte din e-mailadresse.')}</small>{/if}
    {:else}<small class="balanced">{t('No password needed. We’ll send you a link to sign in or create an account.', 'Du behøver ingen adgangskode. Vi sender et link, så du kan logge ind eller oprette en konto.')}</small>{/if}
    <button type="submit" disabled={busy || !configured || ((create || useEmailLink) && !mailAvailable)}>{busy ? t('Please wait…', 'Vent…') : useEmailLink ? t('Send me a sign-in link', 'Send mig et loginlink') : create ? t('Create account', 'Opret konto') : t('Sign in', 'Log ind')}</button>
  </form>
  <nav data-actions aria-label={t('Other ways to continue', 'Andre måder at fortsætte på')}>
    <button type="button" onclick={changeMethod} disabled={busy || (!useEmailLink && !mailAvailable)}>{useEmailLink ? t('Use a password instead', 'Brug en adgangskode i stedet') : t('Use an email link instead', 'Brug et loginlink i stedet')}</button>
    {#if !create && !useEmailLink}<a href={path('/auth/reset')}>{t('Forgot your password?', 'Glemt din adgangskode?')}</a>{/if}
    <a href={path(create ? '/sign-in' : '/create-account')}>{create ? t('Already have an account? Sign in', 'Har du allerede en konto? Log ind') : t('Create an account', 'Opret en konto')}</a>
  </nav>
{/if}

<style>
  .balanced { text-wrap: balance; }
  form + nav > button + a { margin-block-start: 1.25rem; }
</style>
