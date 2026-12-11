<script lang="ts">
	import '../app.css'
	import { page } from '$app/state'
	import IdunIcon from '#lib/components/IdunIcon.svelte'
	import IdunOutline from '#lib/components/IdunOutline.svelte'
	import ExperienceLink from '#lib/components/ExperienceLink.svelte'
	import { editorialPages } from '#lib/content/pages.js'
	const primary = ['project', 'principles', 'technology', 'supporters'] as const
	const earlyNotes = ['/stack', '/flow', '/credentials', '/resilience', '/standards', '/open']
	let identity = $derived(page.route.id?.includes('(identity)'))
	let legacy = $derived(earlyNotes.includes(page.url.pathname))

	let { children, data } = $props()
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg?v=5" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/idun-512.png" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Idun" />
	<meta property="og:locale" content="en_GB" />
	<meta property="og:image" content="https://idun.org/idun-512.png" />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="512" />
	<meta property="og:image:height" content="512" />
	<meta property="og:image:alt" content="Idun wordmark" />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:image" content="https://idun.org/idun-512.png" />
	<meta name="twitter:image:alt" content="Idun wordmark" />
</svelte:head>

<a class="skip-link" href="#main-content">Skip to content</a>
{#if !identity}
  <header class="masthead">
    <a href="/" aria-label="Idun home"><span><IdunIcon size="1.5rem" /></span><span>Idun</span></a>
    <nav aria-label="Main navigation">{#each primary as slug}<a href={`/${slug}`} aria-current={page.url.pathname === `/${slug}` ? 'page' : undefined}>{slug === 'supporters' ? 'Supporters' : editorialPages[slug].label}</a>{/each}<a href="/docs" aria-current={page.url.pathname.startsWith('/docs') ? 'page' : undefined}>Docs</a></nav>
    <ExperienceLink experience={data.experience} />
  </header>
{/if}
<main id="main-content" tabindex="-1" data-public={!identity || undefined} data-identity={identity || undefined} data-signed-in={identity && data.experience.signedIn || undefined} data-legacy={legacy || undefined}>
  {#if legacy}<aside class="early-note"><a href="/technology">Technology</a> / Early design notes<p>These are early ideas for how Idun could work, including credentials and account recovery. Some haven’t been built. <a href="/technology">See what works today.</a></p></aside>{/if}
	{@render children()}
</main>

{#if !identity}
<section aria-label="Email updates">
	<form
		method="post"
		action="https://emailoctopus.com/lists/c8fa6cdc-0d6b-11f1-abc9-07697c2a729d/members/embedded/1.3/add"
		data-message-success="You're subscribed"
		data-message-missing-email-address="Enter your email address"
		data-message-invalid-email-address="Enter a valid email address"
		data-message-bot-submission-error="We couldn't process your signup — please try again"
		data-message-invalid-parameters-error="Check your email address and try again"
		data-message-unknown-error="We couldn't subscribe you — please try again later"
		class="emailoctopus-form"
	>
		<label for="signup-email">Get updates about Idun</label>
		<input
			id="signup-email"
			name="field_0"
			type="email"
			autocomplete="email"
			placeholder="your@email.org"
			aria-label="Email address"
			required
		/>
		<button type="submit">Subscribe</button>
		<label class="emailoctopus-form-row-hp" hidden aria-hidden="true">
			Leave this field empty
			<input type="text" name="hpc8fa6cdc-0d6b-11f1-abc9-07697c2a729d" tabindex="-1" autocomplete="off" />
		</label>
		<input type="hidden" name="successRedirectUrl" value="" />
	</form>
	<IdunOutline />
	<p class="emailoctopus-success-message" role="status"></p>
	<p class="emailoctopus-error-message" role="alert"></p>
</section>
{/if}

<footer>
  {#if !identity}
    <section class="footer-intro"><a href="/" aria-label="Idun home">Idun</a><p>Open identity for an<br />independent internet</p></section>
    <nav aria-label="All pages">{#each Object.entries(editorialPages) as [slug, article]}<a href={`/${slug}`}>{article.label}</a>{/each}<a href="/docs">Docs</a><a href="/docs/badge">Badge</a><a href="/account">Your account</a></nav>
  {/if}
  <p>Idun.org is a project from <a href="https://workshopeuropa.org">Workshop Europa</a></p>
</footer>

<style>
	main,
	section,
	footer {
		inline-size: min(100% - 3rem, 52rem);
		margin-inline: auto;
	}

	main { padding-block-start: 0; }
	main[data-public], .masthead, main[data-public] ~ section, main[data-public] ~ footer { inline-size: min(100% - 5rem, 76rem); }
	main[data-legacy] { max-inline-size: 64rem; padding-block-start: 3rem; }

	main[data-identity] {
		padding-block-start: 3rem;
	}

	section[aria-label="Email updates"] {
		--signup-padding: 2rem;
		--signup-radius: 0.5rem;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: 2rem;
		align-items: center;
		margin-block-start: 3rem;
		padding: var(--signup-padding);
		border-radius: calc(var(--signup-radius) + var(--signup-padding));
		background: color-mix(in srgb, currentColor 10%, transparent);
	}
	section[aria-label="Email updates"] > :global(svg) { grid-column: 2; grid-row: 1 / span 3; }
	section[aria-label="Email updates"] > form,
	section[aria-label="Email updates"] > p { grid-column: 1; }

	form {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0.75rem;
		max-inline-size: 32rem;
	}

	label:not([hidden]) {
		grid-column: 1 / -1;
	}

	input[type="email"],
	button {
		min-inline-size: 0;
		padding: 0.75rem 0.75rem;
		font: inherit;
		color: var(--text);
		background: var(--bg);
		border: 0;
		border-radius: var(--signup-radius);
	}

	input[type="email"] {
		inline-size: 100%;
	}

	input::placeholder {
		color: inherit;
		opacity: 0.65;
	}

	button {
		cursor: pointer;
		background: var(--text);
		color: var(--bg);
	}

	button:disabled {
		cursor: wait;
		opacity: 0.6;
	}

	section p {
		margin: 0;
	}

	section p:not(:empty) {
		margin-block-start: 1rem;
	}

	footer {
		padding-block: 2.5rem 3rem;
		font-size: 0.875rem;
	}

	main[data-identity] ~ footer {
		max-inline-size: 36rem;
	}
	main[data-identity][data-signed-in] ~ footer > p { font-family: var(--body-font); }

  .masthead { display: flex; align-items: center; gap: 2rem; margin-inline: auto; padding-block: 1.5rem; font-size: 0.875rem; }
  .masthead > a:first-child { display: flex; align-items: center; gap: 0.5rem; padding-inline-end: 0.5rem; border-radius: 0.5rem; font-family: var(--interface-font); font-size: 1.25rem; font-weight: 500; text-decoration: none; }
  .masthead > a:first-child > span:first-child { display: inline-flex; padding: 0.25rem; }
  .masthead > a:first-child:focus-visible { background: color-mix(in srgb, currentColor 10%, transparent); }
  @media (hover: hover) { .masthead > a:first-child:hover { background: color-mix(in srgb, currentColor 10%, transparent); } }
  .masthead nav { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1.75rem; margin-inline-start: auto; }
  .masthead nav a { text-decoration: none; }
  .masthead a { display: inline-flex; align-items: center; min-block-size: 2.75rem; }
  .masthead a[aria-current], .masthead nav a:hover { text-decoration: underline; text-underline-offset: 0.35em; }
  .skip-link { position: fixed; inset-block-start: 0.75rem; inset-inline-start: 1rem; z-index: 20; transform: translateY(-200%); padding: 0.75rem; background: var(--text); color: var(--bg); }
  .skip-link:focus { transform: none; }
  .early-note { font-size: 0.875rem; padding-block: 1rem; margin-block-end: 2.5rem; border-block-end: 1px solid var(--border); }
  .early-note p { max-inline-size: 75ch; }
  main[data-public] ~ footer { display: grid; grid-template-columns: 1fr 1.5fr; gap: 2rem; margin-block-start: 3rem; }
  footer > p { grid-column: 1 / -1; margin-block-start: 1rem; font-family: var(--interface-font); }
  footer section { inline-size: auto; border: 0; padding: 0; margin: 0; }
  .footer-intro > a { font-family: var(--interface-font); font-size: 2rem; font-weight: 500; text-decoration: none; }
  .footer-intro p { font-family: var(--editorial-font); font-size: 1.5rem; line-height: 1.4; margin-block-start: 1rem; }
  footer nav { display: grid; grid-template-columns: 1fr 1fr; gap: 0.25rem 1.5rem; align-content: start; }
  footer nav a { padding-block: 0.5rem; text-decoration: none; }
  footer nav a:hover { text-decoration: underline; }
  @media (max-width: 52rem) { .masthead { flex-wrap: wrap; gap: 0.5rem 1.5rem; } .masthead > :global(a:last-child) { margin-inline-start: auto; } .masthead nav { order: 3; inline-size: 100%; margin-inline-start: 0; gap: 0.25rem 1.5rem; } }
  @media (max-width: 42rem) { main[data-public], .masthead, main[data-public] ~ section, main[data-public] ~ footer { inline-size: calc(100% - 2.5rem); } main[data-public] ~ footer { grid-template-columns: 1fr; } }
	footer p {
		margin: 0;
	}

	@media (max-width: 42rem) {
		section[aria-label="Email updates"] { --signup-padding: 1.25rem; column-gap: 1rem; }
		main,
		section,
		footer {
			inline-size: calc(100% - 2rem);
		}
	}

	@media (max-width: 24rem) {
		section[aria-label="Email updates"] { grid-template-columns: minmax(0, 1fr); }
		section[aria-label="Email updates"] > :global(svg) { grid-column: 1; grid-row: 1; justify-self: end; margin-block-end: 1rem; }
		form {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
