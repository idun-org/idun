<script lang="ts">
	import { flows } from '#lib/data.js'

	function actorColor(actor: string): string {
		if (actor === 'User') return 'var(--text)';
		if (actor === 'Network') return 'var(--activitypub-light)';
		if (actor === 'Idun node') return 'var(--idun-light)';
		return 'var(--app-light)';
	}
</script>

<div class="flows">
	{#each flows as flow}
		<div class="flow">
			<div class="flow-title">{flow.title}</div>
			<div class="steps">
				{#each flow.steps as step, i}
					<div class="step" class:alt={i % 2 === 0}>
						<span class="step-actor" style:color={actorColor(step.actor)}>
							{step.actor}
						</span>
						<span class="step-action">{step.action}</span>
					</div>
				{/each}
			</div>
		</div>
	{/each}
</div>

<style>
	.flows {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.flow-title {
		font-size: 0.875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--idun);
		margin-bottom: 0.5rem;
	}

	.steps {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.step {
		display: grid;
		grid-template-columns: 5rem 1fr;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		border-radius: 0.25rem;
	}

	.step.alt {
		background: var(--surface);
	}

	.step-actor {
		font-size: 0.875rem;
		font-weight: 600;
		font-family: 'Lilex', monospace;
	}

	.step-action {
		font-size: 0.875rem;
		color: var(--text-muted);
		line-height: 1.5;
	}

	@media (max-width: 34rem) {
		.step {
			grid-template-columns: 1fr;
			gap: 0.25rem;
		}
	}
</style>
