<script lang="ts">
	import '../app.css'

	let { children } = $props()
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Idun" />
	<meta property="og:locale" content="en_US" />
	<meta name="twitter:card" content="summary" />
</svelte:head>

<main>
	{@render children()}
</main>

<footer>
	<p>Idun.org is a project from <a href="https://workshopeuropa.org">Workshop Europa</a></p>
</footer>

<style>
	main,
	footer {
		inline-size: min(100% - 3rem, 52rem);
		margin-inline: auto;
	}

	main {
		padding-block-start: clamp(3rem, 10vh, 7rem);
	}

	footer {
		padding-block: 2.5rem 3rem;
		font-size: 0.875rem;
	}

	footer p {
		margin: 0;
	}

	@media (max-width: 42rem) {
		main,
		footer {
			inline-size: calc(100% - 2rem);
		}
	}
</style>
