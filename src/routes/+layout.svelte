<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import { sections } from '$lib/data';
	import LayerTag from '$lib/components/LayerTag.svelte';

	let { children } = $props();
</script>

<svelte:head>
	<!-- Favicon -->
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />

	<!-- Open Graph -->
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Idun" />
	<meta property="og:locale" content="en_US" />

	<!-- X (Twitter) Card -->
	<meta name="twitter:card" content="summary" />
</svelte:head>

<div class="page">
	<div class="container">
		<header>
			<div class="title-row">
				<h1><a href="/">Idun</a></h1>
				<span class="version">protocol architecture v0.1</span>
			</div>
			<p class="subtitle">Portable, verified social identity for the federated web</p>

			<div class="legend">
				<LayerTag color="var(--identity)" label="Identity" />
				<LayerTag color="var(--eudi)" label="Eudi" />
				<LayerTag color="var(--did)" label="Did" />
				<LayerTag color="var(--activitypub)" label="Activitypub" />
				<LayerTag color="var(--atproto)" label="At protocol" />
				<LayerTag color="var(--idun)" label="Idun protocol" />
				<LayerTag color="var(--app)" label="Open source" />
			</div>
		</header>

		<nav>
			{#each sections as section}
				<a
					class="nav-btn"
					class:active={page.url.pathname === section.path}
					href={section.path}
				>
					{section.title}
				</a>
			{/each}
		</nav>

		<main>
			{@render children()}
		</main>

		<footer>
			<span>
				<a href="https://github.com/idun-corp" target="_blank" rel="noopener noreferrer">GitHub</a> — open protocol, open source
			</span>
			<span>
				By <a href="https://alfrednerstu.com" target="_blank" rel="noopener noreferrer">Alfred Nerstu</a>
			</span>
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

	h1 a {
		color: inherit;
		text-decoration: none;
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
		text-decoration: none;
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
