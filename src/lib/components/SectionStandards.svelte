<script lang="ts">
	import { standards } from '$lib/data';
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
		gap: 10px;
	}

	.protocol {
		padding: 12px 16px;
		background: var(--surface);
		border-radius: 6px;
		border: 1px solid var(--border);
	}

	.protocol-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 4px;
	}

	.protocol-name {
		font-size: 13px;
		font-weight: 600;
		color: var(--text);
		text-decoration: none;
	}

	a.protocol-name:hover {
		text-decoration: underline;
	}

	.protocol-spec {
		font-size: 10px;
		color: var(--text-dim);
	}

	.protocol-role {
		font-size: 12px;
		color: var(--text-muted);
		margin-bottom: 8px;
	}

	.protocol-tags {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
	}
</style>
