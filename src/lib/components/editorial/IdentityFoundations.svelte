<script lang="ts">
  import { identityFoundations } from '#lib/content/foundations.js'
  let { detailed = false }: { detailed?: boolean } = $props()
</script>

<table aria-label="The foundations of Idun">
  <thead><tr><th scope="col">Mechanism</th><th scope="col">Purpose</th></tr></thead>
  <tbody>
    {#each identityFoundations as mechanism}
      <tr>
        <th scope="row">{mechanism.name}</th>
        <td>
          <p>{mechanism.purpose}</p>
          {#if detailed}<p>{mechanism.explanation}</p><small>{mechanism.status}</small>{/if}
        </td>
      </tr>
    {/each}
  </tbody>
</table>

<style>
  table { inline-size: 100%; border-collapse: collapse; table-layout: fixed; }
  th, td { padding-block: 1.25rem; border-block-end: 1px solid var(--border); text-align: start; vertical-align: top; overflow-wrap: anywhere; }
  th { font-family: var(--interface-font); }
  thead th { padding-block: 0.75rem; border-block-start: 1px solid var(--border); font-size: 0.875rem; font-weight: 400; }
  th:first-child { inline-size: 36%; padding-inline-end: 1.5rem; }
  tbody th { font-size: 1rem; font-weight: 500; line-height: 1.6; }
  p { margin: 0; font-family: var(--editorial-font); font-size: 1.25rem; line-height: 1.5; }
  p + p { margin-block-start: 1rem; }
  small { display: block; margin-block-start: 1rem; font-size: 0.875rem; line-height: 1.6; color: var(--text-muted); }
  @media (max-width: 32rem) { th:first-child { inline-size: 40%; padding-inline-end: 0.5rem; } tbody th { font-size: 0.875rem; } p { font-size: 1.25rem; } }
</style>
