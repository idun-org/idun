<script lang="ts">
  import { page } from '$app/state'
  import { untrack } from 'svelte'
  import { authClient } from '#lib/auth-client.js'
  import { identityPath } from '#lib/identity-ui.js'

  let { data } = $props()
  let busy = $state(false)
  let message = $state('')
  let transaction = $state(untrack(() => data.transaction?.id ?? ''))
  let status = $state(untrack(() => data.transaction?.status ?? (page.url.searchParams.get('result') === 'failed' ? 'failed' : 'idle')))
  let expiresAt = $state(untrack(() => data.transaction?.expiresAt ?? ''))
  let walletUrl = $state('')
  let connectionLost = $state(false)
  let sessionExpired = $state(false)
  let retry = $state(0)
  let checking = $state(false)
  let returning = $state(false)
  const pending = $derived(['pending', 'received'].includes(status))
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  const path = (route: string) => identityPath(route, data.query, data.lang)

  $effect(() => {
    const id = transaction
    retry
    if (!id || !pending || sessionExpired) return
    let stopped = false
    let timer: ReturnType<typeof setTimeout>
    let controller: AbortController | undefined
    async function poll() {
      checking = true
      controller = new AbortController()
      const timeout = setTimeout(() => controller?.abort(), 8000)
      try {
        const response = await fetch(`/api/verification/${id}`, { signal: controller.signal })
        if (stopped) return
        if (response.status === 401) { sessionExpired = true
          return }
        if (response.status === 404) { status = 'failed'
          return }
        if (!response.ok) throw new Error()
        const result = await response.json()
        if (stopped) return
        if (!['pending', 'received', 'completed', 'cancelled', 'expired', 'failed'].includes(result.status)) throw new Error()
        connectionLost = false
        expiresAt = result.expiresAt
        // Only a new server load can confirm a persisted identity. Polling is never proof.
        if (result.status === 'completed') { window.location.assign(path('/verify'))
          return }
        status = result.status
        if (!['pending', 'received'].includes(result.status)) return
      } catch { if (!stopped) connectionLost = true }
      finally { clearTimeout(timeout)
        if (!stopped) checking = false }
      if (!stopped) timer = setTimeout(poll, 2000)
    }
    void poll()
    return () => { stopped = true
      clearTimeout(timer)
      controller?.abort() }
  })

  async function start() {
    if (busy) return
    busy = true
    message = ''
    try {
      const response = await fetch('/api/verification/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ oauthQuery: data.query }) })
      if (response.status === 401) { sessionExpired = true
        return }
      if (!response.ok) throw new Error()
      const result = await response.json()
      transaction = result.id
      walletUrl = result.walletUrl
      expiresAt = result.expiresAt
      connectionLost = false
      status = 'pending'
      const url = new URL(window.location.href)
      url.searchParams.delete('result')
      url.searchParams.set('transaction', transaction)
      window.history.replaceState({}, '', url)
    } catch { message = t('AltID could not start. Wait a minute and try again. Your account has not changed.', 'AltID kunne ikke starte. Vent et minut, og prøv igen. Din konto er ikke ændret.') }
    finally { busy = false }
  }

  async function cancel() {
    if (busy) return
    busy = true
    message = ''
    try {
      const response = await fetch(`/api/verification/${transaction}`, { method: 'DELETE' })
      if (response.status === 401) { sessionExpired = true
        return }
      if (!response.ok) throw new Error()
      status = 'cancelled'
      walletUrl = ''
      connectionLost = false
    } catch { message = t('We could not confirm cancellation. Try again, or let the request expire.', 'Vi kunne ikke bekræfte annulleringen. Prøv igen, eller lad forespørgslen udløbe.') }
    finally { busy = false }
  }

  async function resume() {
    if (busy) return
    busy = true
    message = ''
    try {
      const result = await authClient.oauth2.continue({ postLogin: true, oauth_query: data.query })
      if (result.error) throw new Error()
    } catch { message = t('The application request expired or could not continue. Return to the application and choose Continue with Idun again.', 'Forespørgslen er udløbet eller kunne ikke fortsætte. Gå tilbage til tjenesten, og vælg Fortsæt med Idun igen.') }
    finally { busy = false }
  }

  async function returnToApplication() {
    if (busy) return
    busy = true
    returning = true
    message = ''
    try {
      const result = await authClient.oauth2.consent({ accept: false, oauth_query: data.query })
      if (result.error) throw new Error()
    } catch { message = t('We could not return to the application. Go back to it and start sign-in again.', 'Vi kunne ikke vende tilbage til tjenesten. Gå tilbage til den, og start login igen.') }
    finally { busy = false
      returning = false }
  }
</script>

<svelte:head><title>{t('Verify your identity', 'Bekræft din identitet')} · Idun</title></svelte:head>
{#if data.invalidQuery || data.invalidRequest}
  <h1>{t('Start again from the application', 'Start igen fra tjenesten')}</h1>
  <p role="alert">{t('The sign-in request expired or changed. Return to the application and choose Continue with Idun again.', 'Loginanmodningen er udløbet eller ændret. Gå tilbage til tjenesten, og vælg Fortsæt med Idun igen.')}</p>
{:else if sessionExpired}
  <h1>{t('Sign in again to continue', 'Log ind igen for at fortsætte')}</h1>
  <p role="alert">{t('Your Idun session ended. Sign in again before starting a new verification.', 'Din Idun-session er afsluttet. Log ind igen, før du starter en ny bekræftelse.')}</p>
  <p><a href={path('/sign-in')}>{t('Sign in to Idun', 'Log ind på Idun')}</a></p>
{:else if data.identity}
  <h1>{t('Your identity is verified', 'Din identitet er bekræftet')}</h1>
  <p role="status">{t('Verified with AltID for', 'Bekræftet med AltID for')} <strong>{data.accountEmail}</strong>.</p>
  <p>{t('You decide which applications can receive your verification status. Your original AltID proof and CPR number are not shared with them.', 'Du vælger, hvilke tjenester der kan modtage din bekræftelsesstatus. Dit originale AltID-bevis og CPR-nummer deles ikke med dem.')}</p>
  {#if data.environment === 'test'}<p>{t('This is a test verification and is only valid in the test environment.', 'Dette er en testbekræftelse, der kun gælder i testmiljøet.')}</p>{/if}
  {#if data.query}<button data-primary onclick={resume} disabled={busy}>{busy ? t('Continuing…', 'Fortsætter…') : t('Continue to application permissions', 'Fortsæt til tjenestens tilladelser')}</button>{/if}
{:else if pending}
  <h1>{status === 'received' ? t('Return from AltID to finish', 'Vend tilbage fra AltID for at afslutte') : t('Continue in AltID', 'Fortsæt i AltID')}</h1>
  <p>{t('Use AltID on this phone. After sharing, let AltID return you to this browser to complete the verification.', 'Brug AltID på denne telefon. Når du har delt, skal du lade AltID sende dig tilbage til denne browser for at afslutte bekræftelsen.')}</p>
  <dl><dt>{t('Idun account', 'Idun-konto')}</dt><dd>{data.accountEmail}</dd><dt>{t('Recipient in AltID', 'Modtager i AltID')}</dt><dd>{data.recipientName}</dd></dl>
  {#if status === 'pending' && walletUrl}<p><a class="wallet" href={walletUrl}>{t('Verify with AltID', 'Bekræft med AltID')}</a></p>{/if}
  <p role="status">{status === 'received' ? t('Your details have been received. Verification is only complete after AltID returns you to the original browser.', 'Dine oplysninger er modtaget. Bekræftelsen er først afsluttet, når AltID sender dig tilbage til den oprindelige browser.') : t('Waiting for you to share in AltID.', 'Venter på, at du deler i AltID.')}</p>
  {#if expiresAt}<p><small>{t('Request expires at', 'Forespørgslen udløber kl.')} <time datetime={new Date(expiresAt).toISOString()}>{new Date(expiresAt).toLocaleTimeString(data.lang, { hour: '2-digit', minute: '2-digit' })}</time>.</small></p>{/if}
  {#if connectionLost}
    <p role="status">{t('Connection interrupted. We’re checking again. This does not mean verification failed.', 'Forbindelsen blev afbrudt. Vi prøver igen. Det betyder ikke, at bekræftelsen mislykkedes.')}</p>
    <button onclick={() => retry += 1} disabled={checking}>{t('Check status again', 'Tjek status igen')}</button>
  {/if}
  <details>
    <summary>{t('AltID did not open or return?', 'Åbnede AltID ikke, eller kom du ikke tilbage?')}</summary>
    <p>{t('Use the same regular browser you started in. Private browsing and in-app browsers may prevent the return. If you refreshed this page and cannot reopen AltID, cancel and start a new request.', 'Brug den samme almindelige browser, som du startede i. Privat browsing og browsere i andre apps kan forhindre returen. Hvis du har genindlæst siden og ikke kan åbne AltID igen, skal du annullere og starte en ny forespørgsel.')}</p>
  </details>
  <button onclick={cancel} disabled={busy}>{busy ? t('Cancelling…', 'Annullerer…') : t('Cancel verification', 'Annuller bekræftelse')}</button>
{:else}
  <h1>{status === 'expired' ? t('Your request expired', 'Din forespørgsel er udløbet') : status === 'cancelled' ? t('Verification cancelled', 'Bekræftelsen er annulleret') : status === 'failed' ? t('Verification not completed', 'Bekræftelsen blev ikke gennemført') : t('Verify your identity', 'Bekræft din identitet')}</h1>
  {#if status === 'expired'}<p role="status">{t('The three-minute request expired. Your identity has not been verified. You can start a new request.', 'Forespørgslen udløb efter tre minutter. Din identitet er ikke bekræftet. Du kan starte en ny forespørgsel.')}</p>
  {:else if status === 'cancelled'}<p role="status">{t('Your identity has not been verified. You can try again when you’re ready.', 'Din identitet er ikke bekræftet. Du kan prøve igen, når du er klar.')}</p>
  {:else if status === 'failed'}<p role="alert">{t('We could not complete verification. Start again in the regular browser you use with AltID, and let the app return you to it.', 'Vi kunne ikke gennemføre bekræftelsen. Start igen i den almindelige browser, du bruger med AltID, og lad appen sende dig tilbage til den.')}</p>{/if}
  <p>{t('You are verifying the Idun account', 'Du bekræfter Idun-kontoen')} <strong>{data.accountEmail}</strong>.</p>
  {#if data.application?.requiresIdentity}<p>{t('This application needs a verified identity before you can continue. Confirming your email alone is not enough.', 'Denne tjeneste kræver en bekræftet identitet, før du kan fortsætte. Det er ikke nok at bekræfte din e-mail.')}</p>
  {:else}<p>{t('Identity verification is optional for your Idun account. Some applications require it before you can continue.', 'Identitetsbekræftelse er valgfri for din Idun-konto. Nogle tjenester kræver den, før du kan fortsætte.')}</p>{/if}
  {#if data.available}
    <ol>
      <li>{t('Use this page on the phone where you have AltID.', 'Brug denne side på den telefon, hvor du har AltID.')}</li>
      <li>{t('Check that the recipient in AltID is', 'Kontrollér, at modtageren i AltID er')} <strong>{data.recipientName}</strong>.</li>
      <li>{t('Review the details you share, then let AltID return you to this browser.', 'Kontrollér de oplysninger, du deler, og lad derefter AltID sende dig tilbage til denne browser.')}</li>
    </ol>
    <button class="wallet" onclick={start} disabled={busy}>{busy && !returning ? t('Starting…', 'Starter…') : t('Verify with AltID', 'Bekræft med AltID')}</button>
  {:else}<p role="status">{t('AltID verification is not available in this environment yet. You can still manage your Idun account.', 'AltID-bekræftelse er endnu ikke tilgængelig i dette miljø. Du kan stadig administrere din Idun-konto.')}</p>{/if}
  <details>
    <summary>{t('Using a computer?', 'Bruger du en computer?')}</summary>
    <p>{t('Desktop QR verification is not available in this version. Open the application on your phone and choose Continue with Idun there. Sign in to the same Idun account.', 'QR-bekræftelse fra en computer er ikke tilgængelig i denne version. Åbn tjenesten på din telefon, og vælg Fortsæt med Idun dér. Log ind på den samme Idun-konto.')}</p>
  </details>
{/if}
{#if message}<p role="alert">{message}</p>{/if}
<nav data-actions aria-label={t('Verification help', 'Hjælp til bekræftelse')}>
  {#if data.query && data.application && !pending && !data.invalidQuery && !data.invalidRequest && !sessionExpired}
    <button onclick={returnToApplication} disabled={busy}>{returning ? t('Returning…', 'Vender tilbage…') : `${t('Cancel sign-in and return to', 'Annuller login og gå tilbage til')} ${data.application.name}`}</button>
  {/if}
  <a href="https://borger.dk/altid" target="_blank" rel="noopener noreferrer">{t('Help with AltID (opens a new tab)', 'Hjælp til AltID (åbner en ny fane)')}</a>
  <a href={identityPath('/account', '', data.lang)}>{t('Go to your account', 'Gå til din konto')}</a>
</nav>

<style>
  .wallet { display: block; inline-size: 100%; padding: 1rem 1.5rem; border-radius: 2rem; background: #0f1925; color: #fff; font-family: Inter, system-ui, sans-serif; font-weight: 600; text-align: center; text-decoration: none; }
  .wallet:hover { text-decoration: underline; }
  @media (prefers-color-scheme: dark) { .wallet { color: #0f1925; background: #fff; border: 1px solid #ebebeb; } }
</style>
