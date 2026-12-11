<script lang="ts">
	import { roadmap } from '#lib/data.js'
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
		gap: 0.25rem;
	}

	.phase {
		padding: 1rem;
		background: var(--surface);
		border-radius: 0.5rem;
		border: 1px solid color-mix(in srgb, var(--phase-color) 15%, transparent);
		border-left: 0.25rem solid var(--phase-color);
	}

	.phase-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}

	.phase-time {
		font-size: 0.875rem;
		color: var(--phase-color);
		font-family: 'Lilex', monospace;
		font-weight: 600;
	}

	.phase-title {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--text);
	}

	.phase-item {
		font-size: 0.875rem;
		color: var(--text-muted);
		line-height: 1.6;
		padding-left: 1rem;
		position: relative;
	}

	.bullet {
		position: absolute;
		left: 0;
		color: var(--text-dim);
	}
</style>
