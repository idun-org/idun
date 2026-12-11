<script lang="ts">
  import IdunIcon from '#lib/components/IdunIcon.svelte'
  let { href = '/sign-in', onclick }: { href?: string, onclick?: () => void } = $props()
</script>

{#snippet label()}
  <IdunIcon size="2rem" />
  <span>Continue with Idun</span>
{/snippet}

{#if onclick}
  <button type="button" {onclick}>{@render label()}</button>
{:else}
  <a {href}>{@render label()}</a>
{/if}

<style>
  a, button { display: inline-flex; align-items: center; justify-content: center; gap: 1rem; padding: 1rem 1.25rem; min-block-size: 3.75rem; border: 1px solid var(--text); background: var(--text); color: var(--bg); font: inherit; font-size: 1rem; font-weight: 500; text-decoration: none; cursor: pointer; }
  a:hover, button:hover { background: var(--bg); color: var(--text); }
  @media (max-width: 24rem) { a, button { gap: 0.75rem; padding: 0.75rem; font-size: 0.875rem; } }
</style>
