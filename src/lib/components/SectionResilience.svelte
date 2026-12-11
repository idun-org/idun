<script lang="ts">
	import { resilience } from '#lib/data.js'
</script>

<div class="resilience">
	<p class="intro">
		Idun's architecture ensures no single entity — including Idun itself — is a point of failure.
		The principle: if any one node disappears, recovery requires zero cooperation from that node.
	</p>

	{#each resilience as item}
		<div class="scenario">
			<div class="scenario-title">{item.scenario}</div>
			<div class="outcome">
				<span class="outcome-label survives">Survives:</span>
				<span class="outcome-text">{item.survives}</span>
			</div>
			<div class="outcome">
				<span class="outcome-label at-risk">At risk:</span>
				<span class="outcome-text">{item.atRisk}</span>
			</div>
		</div>
	{/each}
</div>

<style>
	.intro {
		font-size: 1rem;
		line-height: 1.7;
		color: var(--text-muted);
		max-width: 40rem;
		margin-bottom: 1rem;
	}

	.resilience {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.scenario {
		padding: 1rem;
		background: var(--surface);
		border-radius: 0.5rem;
		border: 1px solid var(--border);
	}

	.scenario-title {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--text);
		margin-bottom: 0.5rem;
	}

	.outcome {
		margin-bottom: 0.5rem;
	}

	.outcome-label {
		font-size: 0.875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}

	.outcome-label.survives {
		color: var(--eudi-light);
	}

	.outcome-label.at-risk {
		color: var(--app-light);
	}

	.outcome-text {
		font-size: 0.875rem;
		color: var(--text-muted);
		line-height: 1.5;
	}
</style>
