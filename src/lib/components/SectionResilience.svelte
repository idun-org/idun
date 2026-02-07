<script lang="ts">
	import { resilience } from '$lib/data';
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
		font-size: 13px;
		line-height: 1.7;
		color: var(--text-muted);
		max-width: 640px;
		margin-bottom: 16px;
	}

	.resilience {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.scenario {
		padding: 14px 16px;
		background: var(--surface);
		border-radius: 6px;
		border: 1px solid var(--border);
	}

	.scenario-title {
		font-size: 13px;
		font-weight: 600;
		color: var(--text);
		margin-bottom: 10px;
	}

	.outcome {
		margin-bottom: 6px;
	}

	.outcome-label {
		font-size: 10px;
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
		font-size: 12px;
		color: var(--text-muted);
		line-height: 1.5;
	}
</style>
