<svelte:head>
	<title>Idun — Open-source tools for digital identity</title>
	<meta name="description" content="Explore @idun-org/eudi-verifier, @idun-org/altid and @idun-org/idun-pds. Open-source tools for digital identity, a project from Workshop Europa." />
	<link rel="canonical" href="https://idun.org/" />
	<meta property="og:url" content="https://idun.org/" />
	<meta property="og:title" content="Idun — Open-source tools for digital identity" />
	<meta property="og:description" content="EUDI verification, Danish AltID integration and AT Protocol PDS tooling. A project from Workshop Europa." />
	<meta name="twitter:title" content="Idun — Open-source tools for digital identity" />
	<meta name="twitter:description" content="EUDI verification, Danish AltID integration and AT Protocol PDS tooling. A project from Workshop Europa." />
</svelte:head>

<header>
	<h1>Idun</h1>
	<p>Open-source tools for digital identity</p>
</header>

<section aria-label="Repositories">
	<article>
		<a href="https://github.com/idun-org/eudi-verifier">
			<h2>@idun-org/eudi-verifier</h2>
			<p>Generic presentation requests, credential validation, issuer trust, holder binding and replay protection</p>
		</a>
	</article>
	<article>
		<a href="https://github.com/idun-org/altid">
			<h2>@idun-org/altid</h2>
			<p>Danish credential definitions, AltID registration, certificate handling, wallet links and login policy</p>
		</a>
	</article>
	<article>
		<a href="https://github.com/idun-org/idun-pds">
			<h2>@idun-org/idun-pds</h2>
			<p>Deployment and operational tooling for independently hosted AT Protocol Personal Data Servers</p>
		</a>
	</article>
</section>

<style>
	header {
		margin-block-end: 3rem;
	}

	h1 {
		margin: 0 0 0.75rem;
		font-size: 2.5rem;
		font-weight: 500;
		line-height: 1.2;
	}

	p {
		margin: 0;
	}

	section {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
	}

	article {
		border: 1px solid var(--border);
	}

	article:last-child {
		grid-column: 1 / -1;
	}

	article a {
		display: block;
		block-size: 100%;
		padding: 1.5rem;
		text-decoration: none;
	}

	article a:hover h2 {
		text-decoration-thickness: 0.125rem;
	}

	article a:focus-visible {
		outline-offset: 0.25rem;
	}

	h2 {
		margin: 0 0 1rem;
		font-size: 1.125rem;
		font-weight: 500;
		line-height: 1.5;
		overflow-wrap: anywhere;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	article p {
		color: var(--text);
	}

	@media (max-width: 42rem) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}

		article a {
			padding: 1.25rem;
		}
	}
</style>
