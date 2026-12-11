<script lang="ts">
  import { identityPath } from '#lib/identity-ui.js'
  import { adminDate } from '#lib/admin-display.js'
  let { data, form } = $props()
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
</script>
<svelte:head><title>{data.account.name} · Idun administration</title></svelte:head>
<p><a href={identityPath('/admin/users', '', data.lang)}>{t('All accounts', 'Alle konti')}</a></p>
<h1>{data.account.name}</h1>
<p>{data.account.email}</p>
{#if form?.changed}<p role="status">{t('The account change was applied.', 'Kontoændringen er udført.')}</p>{/if}
{#if form?.failed}<p role="alert">{form.confirmationRequired ? t('Confirm the action before continuing.', 'Bekræft handlingen, før du fortsætter.') : t('The change could not be completed. Check the current account state before trying again.', 'Ændringen kunne ikke gennemføres. Kontrollér kontoens aktuelle tilstand, før du prøver igen.')}</p>{/if}
<section>
  <h2>{t('Account status', 'Kontostatus')}</h2>
  <dl>
    <dt>{t('Access', 'Adgang')}</dt><dd>{data.account.banned ? t('Suspended', 'Suspenderet') : t('Active', 'Aktiv')}</dd>
    <dt>{t('Email', 'E-mail')}</dt><dd>{data.account.emailVerified ? t('Verified', 'Bekræftet') : t('Not verified', 'Ikke bekræftet')}</dd>
    <dt>{t('Role', 'Rolle')}</dt><dd>{data.protectedAccount ? t('Administrator', 'Administrator') : t('Account owner', 'Kontoejer')}</dd>
    <dt>{t('Created', 'Oprettet')}</dt><dd><time datetime={new Date(data.account.createdAt).toISOString()}>{adminDate(data.account.createdAt, data.lang)}</time></dd>
  </dl>
  {#if data.protectedAccount}
    <p>{t('Administrator accounts are protected from suspension and session revocation in this area. Use your account page to sign out.', 'Administratorkonti er beskyttet mod suspension og tilbagekaldelse af sessioner her. Log ud fra din kontoside.')}</p>
  {:else}
    <details>
      <summary>{data.account.banned ? t('Restore account access', 'Genåbn kontoadgang') : t('Suspend account', 'Suspendér konto')}</summary>
      <p>{data.account.banned ? t('The owner will be able to sign in again. Removed sessions and application tokens are not restored.', 'Ejeren kan logge ind igen. Fjernede sessioner og tjenestetokens gendannes ikke.') : t('This blocks Idun sign-in and revokes Idun sessions and stored application tokens. Public social accounts and data remain on their host. Applications may retain their own sessions and already issued tokens until they expire.', 'Dette blokerer Idun-login og tilbagekalder Idun-sessioner og gemte tjenestetokens. Offentlige sociale konti og data bliver hos deres vært. Tjenester kan beholde deres egne sessioner og allerede udstedte tokens, indtil de udløber.')}</p>
      <form method="POST">
        <input type="hidden" name="operation" value={data.account.banned ? 'resume' : 'suspend'} />
        <label><input type="checkbox" name="confirm" value="yes" required />{t('I confirm this change for', 'Jeg bekræfter denne ændring for')} {data.account.email}</label>
        <button type="submit">{data.account.banned ? t('Restore access', 'Genåbn adgang') : t('Suspend account', 'Suspendér konto')}</button>
      </form>
    </details>
  {/if}
</section>
<section>
  <h2>{t('Active Idun sessions', 'Aktive Idun-sessioner')}</h2>
  <p>{t('Session tokens, IP addresses and browser details stay out of this view.', 'Sessionstokens, IP-adresser og browserdetaljer vises ikke her.')}</p>
  {#if data.sessions.length}
    <ul data-rows>{#each data.sessions as session, index (session.id)}
      <li><h3>{t('Session', 'Session')} {index + 1}</h3>
        <p><small>{t('Started', 'Startet')} <time datetime={new Date(session.createdAt).toISOString()}>{adminDate(session.createdAt, data.lang)}</time><br />{t('Expires', 'Udløber')} <time datetime={new Date(session.expiresAt).toISOString()}>{adminDate(session.expiresAt, data.lang)}</time></small></p>
        {#if !data.protectedAccount}<details><summary>{t('Revoke this session', 'Tilbagekald denne session')}</summary>
          <form method="POST"><input type="hidden" name="operation" value="revoke-session" /><input type="hidden" name="sessionId" value={session.id} />
            <label><input type="checkbox" name="confirm" value="yes" required />{t('Sign this session out of Idun.', 'Log denne session ud af Idun.')}</label>
            <button type="submit">{t('Revoke session', 'Tilbagekald session')}</button>
          </form>
        </details>{/if}
      </li>
    {/each}</ul>
    {#if !data.protectedAccount}<details><summary>{t('Revoke all account sessions', 'Tilbagekald alle kontosessioner')}</summary>
      <p>{t('This signs the account out of Idun and removes stored application tokens. Applications may retain their own sessions.', 'Dette logger kontoen ud af Idun og fjerner gemte tjenestetokens. Tjenester kan beholde deres egne sessioner.')}</p>
      <form method="POST"><input type="hidden" name="operation" value="revoke-all" />
        <label><input type="checkbox" name="confirm" value="yes" required />{t('Revoke all Idun sessions for', 'Tilbagekald alle Idun-sessioner for')} {data.account.email}</label>
        <button type="submit">{t('Revoke all sessions', 'Tilbagekald alle sessioner')}</button>
      </form>
    </details>{/if}
  {:else}<p>{t('No active Idun sessions.', 'Ingen aktive Idun-sessioner.')}</p>{/if}
</section>
