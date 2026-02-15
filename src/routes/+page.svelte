<script lang="ts">
	import { sections } from '$lib/data';
	import LayerTag from '$lib/components/LayerTag.svelte';
	import SectionOverview from '$lib/components/SectionOverview.svelte';
	import SectionStack from '$lib/components/SectionStack.svelte';
	import SectionFlows from '$lib/components/SectionFlows.svelte';
	import SectionResilience from '$lib/components/SectionResilience.svelte';
	import SectionCredentials from '$lib/components/SectionCredentials.svelte';
	import SectionStandards from '$lib/components/SectionStandards.svelte';
	import SectionRoadmap from '$lib/components/SectionRoadmap.svelte';
	import SectionOpenQuestions from '$lib/components/SectionOpenQuestions.svelte';

	let activeSection = $state('overview');

	const sectionComponents: Record<string, typeof SectionOverview> = {
		overview: SectionOverview,
		stack: SectionStack,
		flow: SectionFlows,
		resilience: SectionResilience,
		credentials: SectionCredentials,
		standards: SectionStandards,
		open: SectionOpenQuestions,
		roadmap: SectionRoadmap
	};
</script>

<div class="page">
	<div class="container">
		<header>
			<div class="title-row">
				<h1>Idun</h1>
				<span class="version">protocol architecture v0.1</span>
			</div>
			<p class="subtitle">Portable, verified social identity for the federated web</p>

			<div class="legend">
				<LayerTag color="var(--eudi)" label="EUDI / Identity" />
				<LayerTag color="var(--did)" label="DID Identity" />
				<LayerTag color="var(--activitypub)" label="ActivityPub" />
				<LayerTag color="var(--atproto)" label="AT Protocol" />
				<LayerTag color="var(--idun)" label="Idun protocol" />
				<LayerTag color="var(--app)" label="Applications" />
			</div>
		</header>

		<nav>
			{#each sections as section}
				<button
					class="nav-btn"
					class:active={activeSection === section.id}
					onclick={() => (activeSection = section.id)}
				>
					{section.title}
				</button>
			{/each}
		</nav>

		<main>
			{#each sections as section}
				{#if activeSection === section.id}
					{@const Component = sectionComponents[section.id]}
					<Component />
				{/if}
			{/each}
		</main>

		<footer>
			<span><a href="https://github.com/idun-corp" target="_blank" rel="noopener noreferrer">GitHub</a> — open protocol, open source</span>
			<span>Draft — February 2026</span>
		</footer>
	</div>
</div>

<style>
	.page {
		min-height: 100vh;
		background: var(--bg);
	}

	.container {
		max-width: 820px;
		margin: 0 auto;
		padding: 32px 20px;
	}

	header {
		margin-bottom: 32px;
	}

	.title-row {
		display: flex;
		align-items: baseline;
		gap: 12px;
		margin-bottom: 4px;
	}

	h1 {
		font-size: 28px;
		font-weight: 300;
		letter-spacing: -0.02em;
		color: var(--text);
		margin: 0;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
	}

	.version {
		font-size: 12px;
		color: var(--text-dim);
		letter-spacing: 0.05em;
	}

	.subtitle {
		font-size: 13px;
		color: var(--text-dim);
		margin: 4px 0 0 0;
		letter-spacing: 0.02em;
	}

	.legend {
		display: flex;
		gap: 10px;
		margin-top: 20px;
		flex-wrap: wrap;
	}

	nav {
		display: flex;
		gap: 2px;
		margin-bottom: 24px;
		flex-wrap: wrap;
	}

	.nav-btn {
		padding: 6px 14px;
		font-size: 12px;
		font-family: 'JetBrains Mono', monospace;
		background: transparent;
		color: var(--text-dim);
		border: 1px solid transparent;
		border-radius: 4px;
		cursor: pointer;
		transition: all 0.15s ease;
		letter-spacing: 0.02em;
	}

	.nav-btn:hover {
		color: var(--text-muted);
		background: var(--surface);
	}

	.nav-btn.active {
		background: var(--surface-hover);
		color: var(--text);
		border-color: var(--border);
	}

	main {
		border-top: 1px solid var(--border);
		padding-top: 24px;
	}

	footer {
		margin-top: 40px;
		padding-top: 16px;
		border-top: 1px solid var(--border);
		font-size: 11px;
		color: var(--text-dim);
		display: flex;
		justify-content: space-between;
	}

	footer a {
		color: var(--text-muted);
		text-decoration: none;
	}

	footer a:hover {
		text-decoration: underline;
	}
</style>
