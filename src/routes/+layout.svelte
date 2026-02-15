<script lang="ts">
	import '../app.css';

	let { children } = $props();
</script>

<svelte:head>
	<title>Idun — Portable, verified social identity for the federated web</title>
	<meta name="description" content="An open protocol bridging verified identity and social identity on the federated web, built on EUDI Wallet standards and ActivityPub." />

	<!-- Canonical URL -->
	<link rel="canonical" href="https://idun.org/" />

	<!-- Favicon -->
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />

	<!-- Open Graph -->
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://idun.org/" />
	<meta property="og:title" content="Idun — Portable, verified social identity for the federated web" />
	<meta property="og:description" content="An open protocol bridging verified identity and social identity on the federated web, built on EUDI Wallet standards and ActivityPub." />
	<meta property="og:site_name" content="Idun" />
	<meta property="og:locale" content="en_US" />

	<!-- X (Twitter) Card -->
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content="Idun — Portable, verified social identity for the federated web" />
	<meta name="twitter:description" content="An open protocol bridging verified identity and social identity on the federated web, built on EUDI Wallet standards and ActivityPub." />
</svelte:head>

{@render children()}
