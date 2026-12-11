<script lang="ts">
	import { standards } from '#lib/data.js'
	import LayerTag from './LayerTag.svelte';
</script>

<div class="standards">
	{#each standards as standard}
		<div class="protocol">
			<div class="protocol-header">
				{#if standard.url}
					<a class="protocol-name" href={standard.url} target="_blank" rel="noopener noreferrer">{standard.name}</a>
				{:else}
					<span class="protocol-name">{standard.name}</span>
				{/if}
				{#if standard.spec}
					<span class="protocol-spec">{standard.spec}</span>
				{/if}
			</div>
			<div class="protocol-role">{standard.role}</div>
			<div class="protocol-tags">
				{#each standard.tags as tag}
					<LayerTag color={tag.color} label={tag.label} />
				{/each}
			</div>
		</div>
	{/each}
</div>

<style>
	.standards {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.protocol {
		padding: 1rem;
		background: var(--surface);
		border-radius: 0.5rem;
		border: 1px solid var(--border);
	}

	.protocol-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.5rem;
	}

	.protocol-name {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--text);
		text-decoration: none;
	}

	a.protocol-name:hover {
		text-decoration: underline;
	}

	.protocol-spec {
		font-size: 0.875rem;
		color: var(--text-dim);
	}

	.protocol-role {
		font-size: 0.875rem;
		color: var(--text-muted);
		margin-bottom: 0.5rem;
	}

	.protocol-tags {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}
</style>
