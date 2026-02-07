<script lang="ts">
	import '../app.css';

	let { children } = $props();
</script>

<svelte:head>
	<title>Idun — Portable, verified social identity for the federated web</title>
	<meta name="description" content="An open protocol bridging verified identity and social identity on the federated web, built on EUDI Wallet standards and ActivityPub." />
</svelte:head>

{@render children()}
