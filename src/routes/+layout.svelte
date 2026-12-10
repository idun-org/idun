<script lang="ts">
	import '../app.css'

	let { children } = $props()
</script>

<svelte:head>
	<link rel="icon" href="/idun-512.png" type="image/png" sizes="512x512" />
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/idun-512.png" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Idun" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:image" content="https://idun.org/idun-512.png" />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="512" />
	<meta property="og:image:height" content="512" />
	<meta property="og:image:alt" content="Idun wordmark" />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:image" content="https://idun.org/idun-512.png" />
	<meta name="twitter:image:alt" content="Idun wordmark" />
</svelte:head>

<main>
	{@render children()}
</main>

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
		<label for="signup-email">Stay updated on Idun</label>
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
	<p class="emailoctopus-success-message" role="status"></p>
	<p class="emailoctopus-error-message" role="alert"></p>
</section>

<footer>
	<p>Idun.org is a project from <a href="https://workshopeuropa.org">Workshop Europa</a></p>
</footer>

<style>
	main,
	section,
	footer {
		inline-size: min(100% - 3rem, 52rem);
		margin-inline: auto;
	}

	main {
		padding-block-start: clamp(3rem, 10vh, 7rem);
	}

	section {
		margin-block-start: 3rem;
		padding-block-start: 2rem;
		border-block-start: 1px solid var(--border);
	}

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
		padding: 0.625rem 0.75rem;
		font: inherit;
		color: var(--text);
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: 0;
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

	footer p {
		margin: 0;
	}

	@media (max-width: 42rem) {
		main,
		section,
		footer {
			inline-size: calc(100% - 2rem);
		}
	}

	@media (max-width: 24rem) {
		form {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
