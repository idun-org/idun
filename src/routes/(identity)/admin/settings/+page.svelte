<script lang="ts">
  let { data, form } = $props()
  const t = (en: string, da: string) => data.lang === 'da' ? da : en
</script>
<svelte:head><title>{t('Settings', 'Indstillinger')} · Idun administration</title></svelte:head>
<h1>{t('Settings', 'Indstillinger')}</h1>
<p>{t('Control new registrations and review this deployment’s configuration.', 'Styr nye registreringer, og se denne installations konfiguration.')}</p>
{#if form?.saved}<p role="status">{t('Registration settings saved.', 'Registreringsindstillinger er gemt.')}</p>{/if}
{#if form?.failed}<p role="alert">{t('The setting could not be saved. Confirm the change and try again.', 'Indstillingen kunne ikke gemmes. Bekræft ændringen, og prøv igen.')}</p>{/if}
<section>
  <h2>{t('New accounts', 'Nye konti')}</h2>
  <p>{t('Closing registration stops new password and magic-link accounts. Existing accounts can still sign in and recover access.', 'Lukning af registrering stopper nye konti via adgangskode og loginlink. Eksisterende konti kan stadig logge ind og gendanne adgang.')}</p>
  <form method="POST">
    <label><input type="checkbox" name="enabled" value="yes" checked={data.registrationOpen} />{t('Allow new Idun accounts', 'Tillad nye Idun-konti')}</label>
    <label><input type="checkbox" name="confirm" value="yes" required />{t('Apply this registration setting.', 'Anvend denne registreringsindstilling.')}</label>
    <button type="submit">{t('Save registration setting', 'Gem registreringsindstilling')}</button>
  </form>
</section>
<section>
  <h2>{t('Deployment', 'Installation')}</h2>
  <p>{t('These values are managed by deployment configuration. Enabling a feature does not confirm that its live acceptance tests have passed.', 'Disse værdier styres af installationskonfigurationen. Aktivering af en funktion bekræfter ikke, at dens accepttest er bestået i drift.')}</p>
  <dl>
    <dt>{t('Environment', 'Miljø')}</dt><dd>{data.environment === 'production' ? t('Production', 'Produktion') : t('Test', 'Test')}</dd>
    <dt>{t('Origin', 'Oprindelse')}</dt><dd><code>{data.origin}</code></dd>
    <dt>{t('Email delivery', 'E-maillevering')}</dt><dd>{data.emailConfigured ? t('Configured', 'Konfigureret') : t('Not configured', 'Ikke konfigureret')}</dd>
    <dt>{t('AltID wallet configuration', 'AltID-walletkonfiguration')}</dt><dd>{data.walletConfigured ? t('Present', 'Til stede') : t('Incomplete', 'Ufuldstændig')}</dd>
    <dt>{t('Production verification gate', 'Produktionsbekræftelse')}</dt><dd>{data.productionVerificationEnabled ? t('Enabled', 'Aktiveret') : t('Disabled', 'Deaktiveret')}</dd>
    <dt>{t('Verified identity claims', 'Bekræftede identitetsoplysninger')}</dt><dd>{data.identityClaimsEnabled ? t('Release enabled', 'Videregivelse aktiveret') : t('Release disabled', 'Videregivelse deaktiveret')}</dd>
    <dt>{t('Hosted account management', 'Administration af hostede konti')}</dt><dd>{data.pdsEnabled ? t('Enabled', 'Aktiveret') : t('Disabled', 'Deaktiveret')}</dd>
    <dt>{t('External AT Protocol connection', 'Ekstern AT Protocol-forbindelse')}</dt><dd>{data.atprotoEnabled ? t('Enabled', 'Aktiveret') : t('Disabled', 'Deaktiveret')}</dd>
    <dt>{t('PDS monitoring connection', 'PDS-overvågningsforbindelse')}</dt><dd>{data.operationsConfigured ? t('Configured', 'Konfigureret') : t('Not configured', 'Ikke konfigureret')}</dd>
  </dl>
</section>
<section>
  <h2>{t('Administrator access', 'Administratoradgang')}</h2>
  <p>{t('Access is granted explicitly to verified private owner accounts through the operator command. Administrators can manage account access, but cannot impersonate people or change their passwords here.', 'Adgang gives udtrykkeligt til bekræftede private ejerkonti via operatørkommandoen. Administratorer kan styre kontoadgang, men kan ikke udgive sig for at være andre eller ændre deres adgangskoder her.')}</p>
</section>
