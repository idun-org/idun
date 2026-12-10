<script lang="ts">
	import { layers } from '#lib/data.js'
</script>

<div class="stack">
	{#each layers as layer}
		<div class="layer" style:--layer-color={layer.color}>
			<div class="layer-header">
				<span class="layer-num">L{layer.num}</span>
				<span class="layer-name">{layer.name}</span>
			</div>
			<div class="layer-detail">{layer.detail}</div>
			<div class="layer-examples">{layer.examples}</div>
		</div>
	{/each}
</div>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: .25rem;
	}

	.layer {
		padding: 1rem;
		background: var(--surface);
		border-radius: 6px;
		border: 1px solid color-mix(in srgb, var(--layer-color) 20%, transparent);
		border-left: 3px solid var(--layer-color);
	}

	.layer-header {
		display: flex;
		align-items: center;
		gap: .5rem;
		margin-bottom: .5rem;
	}

	.layer-num {
		font-size: .875rem;
		color: var(--layer-color);
		font-weight: 700;
		font-family: 'Lilex', monospace;
	}

	.layer-name {
		font-size: .875rem;
		font-weight: 600;
		color: var(--text);
	}

	.layer-detail {
		font-size: .875rem;
		color: var(--text-muted);
		line-height: 1.6;
		margin-bottom: .5rem;
	}

	.layer-examples {
		font-size: .875rem;
		color: var(--text-dim);
		font-family: 'Lilex', monospace;
	}
</style>
