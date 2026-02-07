<script lang="ts">
	import { layers } from '$lib/data';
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
		gap: 4px;
	}

	.layer {
		padding: 16px;
		background: var(--surface);
		border-radius: 6px;
		border: 1px solid color-mix(in srgb, var(--layer-color) 20%, transparent);
		border-left: 3px solid var(--layer-color);
	}

	.layer-header {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 6px;
	}

	.layer-num {
		font-size: 11px;
		color: var(--layer-color);
		font-weight: 700;
		font-family: 'JetBrains Mono', monospace;
	}

	.layer-name {
		font-size: 14px;
		font-weight: 600;
		color: var(--text);
	}

	.layer-detail {
		font-size: 12px;
		color: var(--text-muted);
		line-height: 1.6;
		margin-bottom: 8px;
	}

	.layer-examples {
		font-size: 11px;
		color: var(--text-dim);
		font-family: 'JetBrains Mono', monospace;
	}
</style>
