<script lang="ts">
	import { flows } from '$lib/data';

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
		gap: 24px;
	}

	.flow-title {
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--idun);
		margin-bottom: 10px;
	}

	.steps {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.step {
		display: grid;
		grid-template-columns: 80px 1fr;
		gap: 12px;
		padding: 8px 12px;
		border-radius: 4px;
	}

	.step.alt {
		background: var(--surface);
	}

	.step-actor {
		font-size: 11px;
		font-weight: 600;
		font-family: 'JetBrains Mono', monospace;
	}

	.step-action {
		font-size: 12px;
		color: var(--text-muted);
		line-height: 1.5;
	}

	@media (max-width: 540px) {
		.step {
			grid-template-columns: 1fr;
			gap: 2px;
		}
	}
</style>
