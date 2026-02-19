<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte'
	import { page } from '$app/state';
	import { sections } from '$lib/data';
	import LayerTag from '$lib/components/LayerTag.svelte';

	let { children } = $props()

	onMount(() => {
		if (window.EmailOctopusForm) {
			window.EmailOctopusForm.init()
		}
	})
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

		<section class="newsletter">
			<p class="emailoctopus-success-message"></p>
			<p class="emailoctopus-error-message"></p>
			<form
				method="post"
				action="https://emailoctopus.com/lists/c8fa6cdc-0d6b-11f1-abc9-07697c2a729d/members/embedded/1.3/add"
				data-message-success="You're subscribed!"
				data-message-missing-email-address="Your email address is required."
				data-message-invalid-email-address="Your email address looks incorrect, please try again."
				data-message-bot-submission-error="This doesn't look like a human submission."
				data-message-invalid-parameters-error="This form has missing or invalid fields."
				data-message-unknown-error="Sorry, an unknown error occurred. Please try again later."
				class="emailoctopus-form"
			>
				<label for="field_0">Stay updated on Idun protocol development</label>
				<div class="emailoctopus-form-row">
					<input
						id="field_0"
						name="field_0"
						type="email"
						placeholder="your@email.com"
						required
					/>
					<div aria-hidden="true" class="emailoctopus-form-row-hp" style="display: none;">
						<input
							type="text"
							name="hpc8fa6cdc-0d6b-11f1-abc9-07697c2a729d"
							tabindex="-1"
							autocomplete="nope"
						/>
					</div>
					<input type="hidden" name="successRedirectUrl" value="" />
					<button type="submit">Subscribe</button>
				</div>
			</form>
		</section>

		<footer>
			<span>
				<a href="https://github.com/idun-org" target="_blank" rel="noopener noreferrer">GitHub</a> — open protocol, open source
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
		padding: 1.5rem 1rem;
	}

	header {
		margin-bottom: 1.5rem;
	}

	.title-row {
		display: flex;
		align-items: baseline;
		gap: .5rem;
		margin-bottom: .5rem;
	}

	h1 {
		font-size: 2rem;
		font-weight: 500;
		color: var(--text);
		margin: 0;
		font-family: 'Lilex', 'SF Mono', 'Fira Code', Menlo, monospace;
	}

	h1 a {
		color: inherit;
		text-decoration: none;
	}

	.version {
		font-size: .75rem;
		color: var(--text-dim);
		letter-spacing: 0.05em;
	}

	.subtitle {
		font-size: 1rem;
		font-weight: 500;
		color: var(--text-dim);
		margin: 0;
	}

	.legend {
		display: flex;
		gap: .5rem;
		margin-top: 1rem;
		flex-wrap: wrap;
	}

	nav {
		display: flex;
		gap: .25rem;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
	}

	.nav-btn {
		padding: .25rem .75rem;
		font-size: .75rem;
		font-family: 'Lilex', monospace;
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
		padding-top: 1.5rem;
	}

	.newsletter {
		margin-top: 40px;
		padding-top: 24px;
		border-top: 1px solid var(--border);
	}

	.newsletter label {
		display: block;
		font-size: 11px;
		color: var(--text-dim);
		margin-bottom: 10px;
		letter-spacing: 0.03em;
	}

	.emailoctopus-form {
		display: contents;
	}

	.emailoctopus-form-row {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	.emailoctopus-form-row input[type="email"] {
		background: var(--surface);
		border: 1px solid var(--border);
		color: var(--text);
		font-family: 'Lilex', monospace;
		font-size: 12px;
		padding: 6px 10px;
		border-radius: 4px;
		width: 220px;
		outline: none;
		transition: border-color 0.15s ease;
	}

	.emailoctopus-form-row input[type="email"]::placeholder {
		color: var(--text-dim);
	}

	.emailoctopus-form-row input[type="email"]:focus {
		border-color: var(--border-active);
	}

	.emailoctopus-form-row button {
		background: var(--surface-hover);
		border: 1px solid var(--border);
		color: var(--text);
		font-family: 'Lilex', monospace;
		font-size: 12px;
		padding: 6px 14px;
		border-radius: 4px;
		cursor: pointer;
		transition: background 0.15s ease;
		letter-spacing: 0.02em;
	}

	.emailoctopus-form-row button:hover {
		background: var(--border);
	}

	.emailoctopus-success-message:not(:empty),
	.emailoctopus-error-message:not(:empty) {
		font-size: 11px;
		margin-bottom: 10px;
		padding: 6px 10px;
		border-radius: 4px;
	}

	.emailoctopus-success-message:not(:empty) {
		background: color-mix(in srgb, #5EAA8D 15%, transparent);
		color: #7CC4A8;
		border: 1px solid color-mix(in srgb, #5EAA8D 30%, transparent);
	}

	.emailoctopus-error-message:not(:empty) {
		background: color-mix(in srgb, #C87070 15%, transparent);
		color: #DA8A8A;
		border: 1px solid color-mix(in srgb, #C87070 30%, transparent);
	}

	footer {
		margin-top: 3rem;
		padding-top: 1rem;
		border-top: 1px solid var(--border);
		font-size: .75rem;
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
