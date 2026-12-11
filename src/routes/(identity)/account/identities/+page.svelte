<script lang="ts">
  import { page } from '$app/state'
  import { identityPath } from '#lib/identity-ui.js'
  let { data, form } = $props()
  let busy = $state(false)
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
  const action = (name: string) => `?/${name}&lang=${data.lang}`
  function destinationFor(identityId: string, current: string) {
    return form?.operation === 'move' && form.fields.identityId === identityId && data.personas.some(persona => persona.id === form.fields.personaId) ? form.fields.personaId : current
  }
  function errorMessage() {
    if (form?.issue === 'uncertain') return data.oauthEnabled ?
      t('The account may have been created. Use Connect an existing AT Protocol account to prove control before creating another.', 'Kontoen kan være oprettet. Brug Forbind en eksisterende AT Protocol-konto til at bevise kontrollen, før du opretter en ny.') :
      t('The account may have been created. Keep its PDS credentials and contact the operator for recovery. Browser connection is not enabled here; avoid creating another identity.', 'Kontoen kan være oprettet. Gem PDS-loginoplysningerne, og kontakt operatøren for gendannelse. Browserforbindelse er ikke aktiveret her. Undlad at oprette endnu en identitet.')
    if (form?.operation === 'persona') return t('The persona could not be created. Use a private name of 1–100 characters. Each account can have up to 20 personas.', 'Personaen kunne ikke oprettes. Brug et privat navn på 1–100 tegn. Hver konto kan have op til 20 personaer.')
    if (form?.operation === 'move' || form?.operation === 'detach') return t('The private entry could not be updated. Reload the page and choose an identity and persona from your inventory.', 'Den private post kunne ikke opdateres. Genindlæs siden, og vælg en identitet og persona fra din oversigt.')
    return t(...(issues[form?.issue ?? ''] ?? issues.unavailable!))
  }
  const issues: Record<string, [string, string]> = {
    invalid: ['Check the handle, invite and account details. Then try again.', 'Kontrollér handle, invitation og kontooplysninger. Prøv derefter igen.'],
    credentials: ['The PDS could not confirm control of this account. Check your PDS credentials.', 'PDS’en kunne ikke bekræfte kontrollen over kontoen. Kontrollér dine PDS-loginoplysninger.'],
    factor: ['This PDS account needs a confirmation code. Enter the code sent by your PDS, then try again.', 'Denne PDS-konto kræver en bekræftelseskode. Indtast koden fra din PDS, og prøv igen.'],
    unavailable: ['The PDS could not be reached. Try connecting the account again later.', 'Der kunne ikke oprettes forbindelse til PDS’en. Prøv at forbinde kontoen igen senere.'],
    uncertain: ['The account may have been created. Use Connect an existing account to check it before creating another.', 'Kontoen kan være oprettet. Brug Forbind en eksisterende konto til at kontrollere den, før du opretter en ny.'],
    conflict: ['This identity could not be added to your private inventory. Contact the operator for help.', 'Identiteten kunne ikke føjes til din private oversigt. Kontakt operatøren for hjælp.'],
    limited: ['The account limit has been reached. Wait before trying again, or contact the operator.', 'Kontogrænsen er nået. Vent med at prøve igen, eller kontakt operatøren.'],
    expired: ['This request has expired or already been used. Reload the page before trying again.', 'Anmodningen er udløbet eller allerede brugt. Genindlæs siden, før du prøver igen.'],
    consent: ['Confirm the information below before continuing.', 'Bekræft oplysningerne nedenfor, før du fortsætter.'],
    passwords: ['The passwords do not match. Enter them again.', 'Adgangskoderne er ikke ens. Indtast dem igen.']
  }
</script>

<svelte:head><title>{t('Social identities', 'Sociale identiteter')} · Idun</title></svelte:head>
<p><a href={identityPath('/account', '', data.lang)}>{t('Your Idun account', 'Din Idun-konto')}</a></p>
<h1>{t('Your social identities', 'Dine sociale identiteter')}</h1>
<p>{t('Organise identities in private personas. Idun does not publish which identities you manage together.', 'Organisér identiteter i private personaer. Idun offentliggør ikke, hvilke identiteter du administrerer sammen.')}</p>
{#if form?.issue}<p role="alert">{errorMessage()}</p>{/if}
{#if !form?.issue && ['persona', 'create', 'connect', 'move', 'detach'].includes(page.url.searchParams.get('done') ?? '')}
  <p role="status">{page.url.searchParams.get('done') === 'detach' ? t('Removed from your private inventory. The PDS account is still active.', 'Fjernet fra din private oversigt. PDS-kontoen er stadig aktiv.') : t('Your private inventory is updated.', 'Din private oversigt er opdateret.')}</p>
{/if}

<section aria-labelledby="inventory-title">
  <h2 id="inventory-title">{t('Private personas', 'Private personaer')}</h2>
  <p>{t('A persona is a private way to group your identities. Its name is not sent to the PDS or other services.', 'En persona er en privat måde at samle dine identiteter på. Navnet sendes ikke til PDS’en eller andre tjenester.')}</p>
  {#if !data.personas.length}<p>{t('Create a persona to add your first identity.', 'Opret en persona for at tilføje din første identitet.')}</p>{/if}
  {#each data.personas as persona}
    <article>
      <h3>{persona.label}</h3>
      {#each data.identities.filter(identity => identity.personaId === persona.id) as identity}
        <section>
          <h4>{identity.handle}</h4>
          <p><code>{identity.did}</code><br /><small>{identity.pds}</small></p>
          <a href={`https://bsky.app/profile/${encodeURIComponent(identity.did)}`} rel="noreferrer">{t('Open public profile', 'Åbn offentlig profil')}</a>
          <details open={form?.fields.identityId === identity.id && (form?.operation === 'move' || form?.operation === 'detach')}>
            <summary>{t('Manage this identity', 'Administrér denne identitet')}</summary>
            <form method="POST" action={action('move')} onsubmit={() => busy = true}>
              <input type="hidden" name="identityId" value={identity.id} /><input type="hidden" name="consent" value="yes" />
              <label>{t('Private persona', 'Privat persona')}<select name="personaId" required>{#each data.personas as destination}<option value={destination.id} selected={destination.id === destinationFor(identity.id, persona.id)}>{destination.label}</option>{/each}</select></label>
              <button type="submit" disabled={busy}>{t('Move to persona', 'Flyt til persona')}</button>
            </form>
            <p>{t('Removing an entry does not delete the PDS account, its data or its public identity. You can still sign in through compatible clients.', 'Fjernelse af en post sletter ikke PDS-kontoen, dens data eller dens offentlige identitet. Du kan stadig logge ind via kompatible klienter.')}</p>
            <form method="POST" action={action('detach')} onsubmit={() => busy = true}>
              <input type="hidden" name="identityId" value={identity.id} />
              <label data-confirm><input type="checkbox" name="consent" value="yes" required />{t('Remove only the private Idun connection.', 'Fjern kun den private Idun-forbindelse.')}</label>
              <button type="submit" disabled={busy}>{t('Remove from Idun', 'Fjern fra Idun')}</button>
            </form>
          </details>
        </section>
      {:else}<p>{t('No identities in this persona yet.', 'Der er endnu ingen identiteter i denne persona.')}</p>{/each}
    </article>
  {/each}
  <form method="POST" action={action('persona')} onsubmit={() => busy = true}>
    <input type="hidden" name="consent" value="yes" />
    <label>{t('New private persona', 'Ny privat persona')}<input name="label" maxlength="100" required autocomplete="off" value={form?.operation === 'persona' ? form.fields.label : ''} /></label>
    <button type="submit" disabled={busy}>{t('Create persona', 'Opret persona')}</button>
  </form>
</section>

{#if data.unresolved.length}
  <section aria-labelledby="unfinished-title">
    <h2 id="unfinished-title">{t('Check unfinished requests', 'Kontrollér uafsluttede anmodninger')}</h2>
    <p>{data.oauthEnabled ? t('These requests could not be confirmed. Connect the account through its PDS to prove control and recover its private entry. Creating it again could make a second identity.', 'Disse anmodninger kunne ikke bekræftes. Forbind kontoen via dens PDS for at bevise kontrollen og gendanne den private post. En ny oprettelse kan give en ekstra identitet.') : t('These requests could not be confirmed. Keep the PDS credentials and contact the operator for recovery. Browser connection is not enabled here. Creating the account again could make a second identity.', 'Disse anmodninger kunne ikke bekræftes. Gem PDS-loginoplysningerne, og kontakt operatøren for gendannelse. Browserforbindelse er ikke aktiveret her. En ny oprettelse kan give en ekstra identitet.')}</p>
    <ul>{#each data.unresolved as operation}<li>{operation.handle}</li>{/each}</ul>
  </section>
{/if}

{#if data.personas.length}
  <section aria-labelledby="add-title">
    <h2 id="add-title">{t('Add an identity', 'Tilføj en identitet')}</h2>
    {#if data.pdsOrigin}<p>{t('Hosting provider', 'Hostingudbyder')}: <strong>{data.pdsOrigin}</strong></p>{/if}
    <p>{t('Your DID and handle are public. Every new account has its own DID and repository. Your private Idun account and other identities are not included.', 'Dit DID og handle er offentlige. Hver ny konto har sit eget DID og datalager. Din private Idun-konto og andre identiteter medtages ikke.')}</p>
    {#if data.oauthEnabled}
      <p><a href={identityPath('/account/social', '', data.lang)}>{t('Connect an existing AT Protocol account', 'Forbind en eksisterende AT Protocol-konto')}</a></p>
      <p>{t('You confirm control through the account’s PDS sign-in page. Its password and social data stay with that provider.', 'Du bekræfter kontrollen via kontoens PDS-loginside. Adgangskoden og de sociale data forbliver hos udbyderen.')}</p>
    {:else}<p>{t('Browser-based account connection is not enabled yet. You can keep using your PDS account independently.', 'Forbindelse via browseren er endnu ikke aktiveret. Du kan fortsat bruge din PDS-konto uafhængigt.')}</p>{/if}
    {#if data.pdsOrigin}
    <details open={form?.operation === 'create' && form.issue !== 'uncertain'}>
      <summary>{t('Create a new hosted account', 'Opret en ny hostet konto')}</summary>
      <p>{t('You need an invitation from the PDS operator. Use a separate recovery email or alias and save the PDS password so you can sign in independently of Idun.', 'Du skal bruge en invitation fra PDS-operatøren. Brug en separat gendannelses-e-mail eller et alias, og gem PDS-adgangskoden, så du kan logge ind uafhængigt af Idun.')}</p>
      <p>{t('Available handle domains', 'Tilgængelige handle-domæner')}: {data.domains.map(domain => `.${domain}`).join(', ')}</p>
      <form method="POST" action={action('create')} onsubmit={() => busy = true}>
        <input type="hidden" name="operationId" value={data.createIntent} />
        <label>{t('Private persona', 'Privat persona')}<select name="personaId" required><option value="">{t('Choose a persona', 'Vælg en persona')}</option>{#each data.personas as persona}<option value={persona.id} selected={form?.operation === 'create' && form.fields.personaId === persona.id}>{persona.label}</option>{/each}</select></label>
        <label>Handle<input name="identifier" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="253" required aria-describedby="handle-help" value={form?.operation === 'create' ? form.fields.identifier : ''} /></label>
        <small id="handle-help">{t('Enter the full handle, including one of the domains above.', 'Indtast hele dit handle, inklusive et af domænerne ovenfor.')}</small>
        <label>{t('PDS recovery email', 'E-mail til PDS-gendannelse')}<input type="email" name="email" autocomplete="email" maxlength="320" required /></label>
        <label>{t('Invitation code', 'Invitationskode')}<input type="password" name="inviteCode" autocomplete="off" maxlength="256" required /></label>
        <label>{t('New PDS password', 'Ny PDS-adgangskode')}<input type="password" name="password" autocomplete="new-password" minlength="12" maxlength="256" required /></label>
        <label>{t('Repeat PDS password', 'Gentag PDS-adgangskode')}<input type="password" name="passwordAgain" autocomplete="new-password" minlength="12" maxlength="256" required /></label>
        <label data-confirm><input type="checkbox" name="consent" value="yes" required />{t('Create a public social identity and keep its Idun connection private.', 'Opret en offentlig social identitet, og hold dens Idun-forbindelse privat.')}</label>
        <button type="submit" disabled={busy}>{t('Create hosted account', 'Opret hostet konto')}</button>
      </form>
    </details>
    {/if}
  </section>
{/if}

<section>
  <h2>{t('Keep control of your identity', 'Bevar kontrollen over din identitet')}</h2>
  <p>{t('Each DID belongs to its own AT Protocol identity. You can use compatible clients and follow the supported migration process to change PDS providers. Moving an entry between personas here changes only your private inventory.', 'Hvert DID hører til sin egen AT Protocol-identitet. Du kan bruge kompatible klienter og følge den understøttede migrationsproces for at skifte PDS-udbyder. Flytning mellem personaer her ændrer kun din private oversigt.')}</p>
  <a href="https://atproto.com/guides/account-migration" rel="noreferrer">{t('Read the AT Protocol migration guide', 'Læs migrationsvejledningen til AT Protocol')}</a>
</section>

<style>
  article { border-block-start: 1px solid var(--border); padding-block-start: 1.5rem; margin-block: 1.5rem; }
  h3, h4 { font-size: 1rem; font-weight: 500; margin: 0 0 0.75rem; overflow-wrap: anywhere; }
  article > section { margin-block-start: 1.5rem; }
  code { overflow-wrap: anywhere; font-size: 0.875rem; }
  label[data-confirm] { display: flex; gap: 0.75rem; align-items: flex-start; }
  label[data-confirm] input { inline-size: 1.25rem; block-size: 1.25rem; min-block-size: 0; padding: 0; flex: 0 0 auto; margin: 0.125rem 0 0; }
</style>
