<script lang="ts">
  import { authClient } from '#lib/auth-client.js'
  import { identityPath, permissionDescriptions } from '#lib/identity-ui.js'
  let { data, form } = $props()
  let busy = $state(false)
  let message = $state('')
  const initialName = () => data.user.name
  let name = $state(initialName())
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  async function signOut() {
    busy = true
    try {
      const result = await authClient.signOut()
      if (result.error) throw new Error()
      window.location.assign(identityPath('/sign-in', '', data.lang))
    } catch { message = t('Sign-out failed. Try again.', 'Log ud mislykkedes. Prøv igen.') }
    finally { busy = false }
  }
  async function saveName(event: SubmitEvent) {
    event.preventDefault()
    if (busy) return
    busy = true
    message = ''
    try {
      const result = await authClient.updateUser({ name })
      if (result.error) throw new Error()
      message = t('Your name is updated.', 'Dit navn er opdateret.')
    } catch { message = t('Changes could not be saved. Try again.', 'Ændringerne kunne ikke gemmes. Prøv igen.') }
    finally { busy = false }
  }
</script>
<svelte:head><title>{t('Your account', 'Din konto')} · Idun</title></svelte:head>
<h1>{t('Your Idun account', 'Din Idun-konto')}</h1>
{#if data.canAdmin}<p><a href={identityPath('/admin', '', data.lang)}>{t('Open administration', 'Åbn administration')}</a></p>{/if}
<p>{data.user.email} · {data.user.emailVerified ? t('Email verified', 'E-mail bekræftet') : t('Email not verified', 'E-mail ikke bekræftet')}</p>
{#if message}<p role="status">{message}</p>{/if}
{#if form?.disconnected}<p role="status">{t('The application is disconnected. Existing sessions in that application may remain active; sign out there too if needed.', 'Forbindelsen til tjenesten er fjernet. Eksisterende sessioner i tjenesten kan stadig være aktive. Log også ud dér, hvis det er nødvendigt.')}</p>{/if}
{#if form?.disconnectFailed}<p role="alert">{t('The application could not be disconnected. Please try again.', 'Forbindelsen til tjenesten kunne ikke fjernes. Prøv igen.')}</p>{/if}
<section>
  <h2>{t('Social identities', 'Sociale identiteter')}</h2>
  <p>{t('Keep your hosted social identities in private personas. Their relationships are visible only in your Idun account.', 'Organisér dine hostede sociale identiteter i private personaer. Forbindelserne er kun synlige på din Idun-konto.')}</p>
  {#if data.pdsAvailable}<a href={identityPath('/account/identities', '', data.lang)}>{t('Manage social identities', 'Administrér sociale identiteter')}</a>
  {:else}<p>{t('Hosted identity management is not enabled on this Idun service yet.', 'Administration af hostede identiteter er endnu ikke aktiveret på denne Idun-tjeneste.')}</p>{/if}
</section>
<section>
  <h2>{t('Identity verification', 'Identitetsbekræftelse')}</h2>
  {#if data.identity}
    <p>{t('Verified with AltID', 'Bekræftet med AltID')} · {data.identity.environment === 'test' ? t('Test only', 'Kun test') : t('Production', 'Produktion')}</p>
    <p>{t('Revalidation required by', 'Bekræft igen senest')} {new Date(data.identity.expiresAt).toLocaleString(data.lang)}</p>
  {:else}<p>{t('Your identity has not been verified. This is separate from verifying your email.', 'Din identitet er ikke bekræftet. Dette er adskilt fra bekræftelse af din e-mail.')}</p>{/if}
  <a href={identityPath('/verify', '', data.lang)}>{data.identity ? t('View verification', 'Se bekræftelse') : t('Verify your identity', 'Bekræft din identitet')}</a>
</section>
<section>
  <h2>{t('Connected applications', 'Forbundne tjenester')}</h2>
  {#if data.socialAvailable}<p><a href={identityPath('/account/social', '', data.lang)}>{t('Connect an AT Protocol account', 'Forbind en AT Protocol-konto')}</a></p>{/if}
  {#if data.applications.length}
    <ul>{#each data.applications as app}
      <li><strong>{app.name}</strong>
        <ul>{#each app.scopes as scope}<li>{permissionDescriptions[scope] ? t(...permissionDescriptions[scope]) : scope}</li>{/each}</ul>
        <details>
          <summary>{t('Disconnect', 'Fjern forbindelse til')} {app.name}</summary>
          <p>{t('This removes its permission to access your Idun information. It does not delete your account or data in the application, or sign you out there.', 'Dette fjerner tjenestens adgang til dine Idun-oplysninger. Det sletter ikke din konto eller dine data i tjenesten og logger dig ikke ud dér.')}</p>
          <form method="POST" action={`?/disconnect&lang=${data.lang}`}><input type="hidden" name="id" value={app.id} /><button type="submit">{t('Disconnect', 'Fjern forbindelse til')} {app.name}</button></form>
        </details>
      </li>
    {/each}</ul>
  {:else}<p>{t('No applications connected. Start from an application’s Continue with Idun button.', 'Ingen tjenester er forbundet. Start fra en tjenestes Fortsæt med Idun-knap.')}</p>{/if}
</section>
<section>
  <h2>{t('Account details', 'Kontooplysninger')}</h2>
  <form method="POST" onsubmit={saveName} aria-busy={busy}><label>{t('Display name', 'Visningsnavn')}<input name="name" bind:value={name} autocomplete="name" maxlength="100" required /></label><button type="submit" disabled={busy || !name.trim() || name === data.user.name}>{t('Save name', 'Gem navn')}</button></form>
  <p><a href={identityPath('/auth/reset', '', data.lang)}>{t('Reset your password', 'Nulstil din adgangskode')}</a></p>
  <button onclick={signOut} disabled={busy}>{t('Sign out', 'Log ud')}</button>
</section>
