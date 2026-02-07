<script lang="ts">
	import { roadmap } from '$lib/data';
</script>

<div class="roadmap">
	{#each roadmap as phase}
		<div class="phase" style:--phase-color={phase.color}>
			<div class="phase-header">
				<span class="phase-time">{phase.phase}</span>
				<span class="phase-title">{phase.title}</span>
			</div>
			{#each phase.items as item}
				<div class="phase-item">
					<span class="bullet">·</span>
					{item}
				</div>
			{/each}
		</div>
	{/each}
</div>

<style>
	.roadmap {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.phase {
		padding: 14px 16px;
		background: var(--surface);
		border-radius: 6px;
		border: 1px solid color-mix(in srgb, var(--phase-color) 15%, transparent);
		border-left: 3px solid var(--phase-color);
	}

	.phase-header {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 8px;
	}

	.phase-time {
		font-size: 11px;
		color: var(--phase-color);
		font-family: 'JetBrains Mono', monospace;
		font-weight: 600;
	}

	.phase-title {
		font-size: 13px;
		font-weight: 600;
		color: var(--text);
	}

	.phase-item {
		font-size: 12px;
		color: var(--text-muted);
		line-height: 1.6;
		padding-left: 12px;
		position: relative;
	}

	.bullet {
		position: absolute;
		left: 0;
		color: var(--text-dim);
	}
</style>
