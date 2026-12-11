<script lang="ts">
  let { ecosystem = false }: { ecosystem?: boolean } = $props()
</script>

<figure>
  {#if ecosystem}
    <ul aria-label="Examples of independent services">
      <li>Publications</li><li>Communities</li><li>Associations</li><li>Social networks</li><li>Events</li><li>Public-interest services</li>
    </ul>
    <p aria-hidden="true">↕</p>
    <strong>Idun <span>Sign-in & information you agree to share</span></strong>
    <figcaption>An example of how services could connect. Each keeps its own data and rules. Posts, contacts and followers aren’t automatically shared between them.</figcaption>
  {:else}
    <ol aria-label="Account and verification responsibilities">
      <li><span>Identity evidence</span><strong>Issuers & wallets</strong><small>AltID is experimental · Other wallets planned</small></li>
      <li><span>Credential verification</span><strong>AltID → EUDI verifier</strong><small>Checks wallet evidence against trusted issuers</small></li>
      <li><span>Accounts & sign-in</span><strong>Idun authentication</strong><small>Pairwise identifiers · Consent · Minimal claims</small></li>
      <li><span>Relying parties</span><strong>Independent services</strong><small>Each service manages its own accounts and rules</small></li>
    </ol>
    <section aria-label="Portable social identities">
      <h3>Portable social identity & hosting</h3>
      <dl><dt>AT Protocol DID</dt><dd>A lasting social identifier, separate from a pairwise sign-in identifier.</dd><dt>PDS</dt><dd>The current home for the account, repository and files. Early hosting tools exist; Idun management is planned.</dd></dl>
    </section>
    <aside>Identity association is the planned connection you choose between selected identities, after proving control. Verification and shared hosting must not publish that relationship.</aside>
    <figcaption>These are separate responsibilities, not steps everyone must follow. Idun uses AltID and the EUDI verifier for wallet checks; PDS hosting has its own service boundary.</figcaption>
  {/if}
</figure>

<style>
  figure { margin: 0; padding-block: 2rem; }
  ul { display: grid; grid-template-columns: repeat(3, 1fr); list-style: none; padding: 0; margin: 0; border-block-start: 1px solid var(--border); }
  ul li { padding: 1rem 0.75rem; border-block-end: 1px solid var(--border); text-align: center; font-size: 0.875rem; }
  figure > p { text-align: center; font-size: 2rem; margin: 0.5rem; }
  figure > strong { display: block; padding: 1.5rem; background: var(--text); color: var(--bg); font-size: 1.5rem; font-weight: 500; text-align: center; }
  strong span { display: block; font-size: 0.875rem; font-weight: 400; margin-block-start: 0.5rem; }
  ol { padding: 0; margin: 0; list-style: none; border-block-start: 1px solid var(--border); }
  ol li { display: grid; grid-template-columns: 1fr 1.5fr; gap: 0.25rem 1.5rem; padding: 1.25rem 0; border-block-end: 1px solid var(--border); }
  ol span, small, aside, figcaption { font-size: 0.875rem; line-height: 1.6; }
  ol strong { font-weight: 500; }
  small { grid-column: 2; }
  aside { padding-block: 1.25rem; border-block-end: 1px dashed var(--border); }
  section { padding-block: 1.5rem; border-block-end: 1px solid var(--border); }
  h3 { margin: 0 0 1rem; font-size: 1rem; font-weight: 500; }
  dl { display: grid; grid-template-columns: 1fr 1.5fr; gap: 1rem 1.5rem; margin: 0; font-size: 0.875rem; }
  dd { margin: 0; }
  figcaption { margin-block-start: 1.25rem; max-inline-size: 70ch; color: var(--text-muted); }
  @media (max-width: 38rem) { ul { grid-template-columns: repeat(2, 1fr); } ol li { grid-template-columns: 1fr; gap: 0.5rem; } small { grid-column: 1; } dl { grid-template-columns: 1fr; gap: 0.5rem; } dd + dt { margin-block-start: 0.75rem; } }
</style>
