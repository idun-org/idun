<script lang="ts">
	import { openQuestions } from '#lib/data.js'
</script>

<div class="questions">
	<p class="intro">
		These are known gaps and unresolved design decisions in the current protocol architecture.
		They are published openly to invite collaboration and to be honest about what remains unsolved.
	</p>

	{#each openQuestions as q}
		<div class="question">
			<div class="question-header">
				<span class="question-title">{q.question}</span>
				<span class="question-status" class:open={q.status === 'Open'} class:partial={q.status !== 'Open'}>
					{q.status}
				</span>
			</div>
			<div class="question-detail">{q.detail}</div>
			<div class="question-approaches">
				<span class="approaches-label">Approaches: </span>
				<span class="approaches-text">{q.approaches}</span>
			</div>
		</div>
	{/each}
</div>

<style>
	.questions {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.intro {
		font-size: 1rem;
		line-height: 1.7;
		color: var(--text-muted);
		max-width: 40rem;
		margin-bottom: 0.5rem;
	}

	.question {
		padding: 1rem;
		background: var(--surface);
		border-radius: 0.5rem;
		border: 1px solid var(--border);
	}

	.question-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.5rem;
	}

	.question-title {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--text);
	}

	.question-status {
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		padding: 0.25rem 0.75rem;
		border-radius: 0.25rem;
	}

	.question-status.open {
		color: var(--idun-light);
		background: color-mix(in srgb, var(--idun) 10%, transparent);
		border: 1px solid color-mix(in srgb, var(--idun) 25%, transparent);
	}

	.question-status.partial {
		color: var(--eudi-light);
		background: color-mix(in srgb, var(--eudi) 10%, transparent);
		border: 1px solid color-mix(in srgb, var(--eudi) 25%, transparent);
	}

	.question-detail {
		font-size: 0.875rem;
		color: var(--text-muted);
		line-height: 1.6;
		margin-bottom: 0.5rem;
	}

	.question-approaches {
		font-size: 0.875rem;
		line-height: 1.5;
	}

	.approaches-label {
		color: var(--text-dim);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-size: 0.875rem;
	}

	.approaches-text {
		color: var(--text-muted);
	}
</style>
