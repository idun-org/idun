<script lang="ts">
  import { applyAction, deserialize } from '$app/forms'
  import { identityPath } from '#lib/identity-ui.js'
  let { data, form } = $props()
  let busy = $state(false)
  let transportError = $state(false)
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  async function connect(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault()
    if (busy) return
    busy = true
    transportError = false
    try {
      const body = new URLSearchParams()
      for (const [key, value] of new FormData(event.currentTarget)) if (typeof value === 'string') body.append(key, value)
      const response = await fetch(event.currentTarget.action, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'x-sveltekit-action': 'true', Accept: 'application/json' }, body })
      const result = deserialize(await response.text())
      if (result.type === 'redirect') window.location.assign(result.location)
      else await applyAction(result)
    } catch { transportError = true } finally { busy = false }
  }
</script>

<svelte:head><title>{t('Social accounts', 'Sociale konti')} · Idun</title></svelte:head>
<a href={identityPath('/account', '', data.lang)}>{t('Your Idun account', 'Din Idun-konto')}</a>
<h1>{t('Your social accounts', 'Dine sociale konti')}</h1>
<p>{t('Keep a private inventory of the AT Protocol accounts you control. Choose a persona for each connection.', 'Bevar en privat oversigt over de AT Protocol-konti, du styrer. Vælg en persona til hver forbindelse.')}</p>
{#if data.connected}<p role="status">{t('The account is connected privately.', 'Kontoen er forbundet privat.')}</p>{/if}
{#if transportError || data.connectionFailed || form?.issue === 'connection'}<p role="alert">{t('The connection could not be completed. Check the handle, choose your persona and try again. Sign in again if your Idun session has expired.', 'Forbindelsen kunne ikke gennemføres. Kontrollér navnet, vælg din persona, og prøv igen. Log ind igen, hvis din Idun-session er udløbet.')}</p>{/if}
{#if form?.issue === 'consent'}<p role="alert">{t('Confirm the action before continuing.', 'Bekræft handlingen, før du fortsætter.')}</p>{/if}

<section>
  <h2>{t('Connect an account', 'Forbind en konto')}</h2>
  <p>{t('Sign in with your hosting provider to prove control. The connection is private to your Idun account; sharing it is a separate choice.', 'Log ind hos din hostingudbyder for at bevise kontrol. Forbindelsen er privat for din Idun-konto. Deling er et separat valg.')}</p>
  {#if data.personas.length}
    <form method="POST" action={`?lang=${data.lang}`} aria-busy={busy} onsubmit={connect}>
      <label>{t('AT Protocol handle or DID', 'AT Protocol-navn eller DID')}<input name="identifier" required maxlength="253" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="alfred.idun.org" /></label>
      <label>{t('Private persona', 'Privat persona')}<select name="personaId" required>
        <option value="">{t('Choose a persona', 'Vælg en persona')}</option>
        {#each data.personas as persona}<option value={persona.id}>{persona.label}</option>{/each}
      </select></label>
      <label><input type="checkbox" name="consent" value="yes" required />{t('Save this connection privately under the selected persona.', 'Gem forbindelsen privat under den valgte persona.')}</label>
      <button type="submit" disabled={busy}>{busy ? t('Connecting…', 'Opretter forbindelse…') : t('Continue to your hosting provider', 'Fortsæt til din hostingudbyder')}</button>
    </form>
  {:else}<p>{t('Create a private persona below before connecting your first account.', 'Opret en privat persona nedenfor, før du forbinder din første konto.')}</p>{/if}
</section>

<section>
  <h2>{t('Connected accounts', 'Forbundne konti')}</h2>
  {#if data.identities.length}
    <ul>{#each data.identities as account}
      <li><strong>{account.handle}</strong><dl><dt>{t('Persona', 'Persona')}</dt><dd>{account.label}</dd><dt>DID</dt><dd>{account.did}</dd><dt>{t('Hosting provider', 'Hostingudbyder')}</dt><dd>{account.pds}</dd></dl>
        <details><summary>{t('Remove private connection', 'Fjern privat forbindelse')}</summary>
          <p>{t('This removes the account from your Idun inventory. Your social account, posts and hosting continue independently.', 'Dette fjerner kontoen fra din Idun-oversigt. Din sociale konto, dine indlæg og din hosting fortsætter uafhængigt.')}</p>
          <form method="POST" action={`?lang=${data.lang}`}><input type="hidden" name="operation" value="disconnect" /><input type="hidden" name="id" value={account.id} /><input type="hidden" name="consent" value="yes" /><button type="submit">{t('Remove connection', 'Fjern forbindelse')} {account.handle}</button></form>
        </details>
      </li>
    {/each}</ul>
  {:else}<p>{t('No social accounts connected yet.', 'Ingen sociale konti er forbundet endnu.')}</p>{/if}
</section>

<section>
  <h2>{t('Add a private persona', 'Tilføj en privat persona')}</h2>
  <p>{t('A label helps you organise accounts. It stays in Idun’s private inventory.', 'Et navn hjælper dig med at organisere konti. Det bliver i Iduns private oversigt.')}</p>
  <form method="POST" action={`?lang=${data.lang}`}><input type="hidden" name="operation" value="persona" /><label>{t('Private label', 'Privat navn')}<input name="label" required maxlength="100" autocomplete="off" /></label><button type="submit">{t('Add persona', 'Tilføj persona')}</button></form>
</section>

<style>
  label:has(input[type='checkbox']) { display: grid; grid-template-columns: auto 1fr; gap: 0.75rem; align-items: start; }
  input[type='checkbox'] { inline-size: 1.25rem; min-block-size: 1.25rem; margin-block-start: 0.25rem; padding: 0; }
</style>
