<script lang="ts">
</script>

<div class="overview">
	<p class="intro">
		Idun is an open protocol that bridges verified identity and social identity on the federated web.
		It defines how platforms issue, share, and verify social trust credentials — built on EUDI Wallet
		standards, decentralised identifiers, and both ActivityPub and AT Protocol federation. It is
		protocol-agnostic by design: one identity, any network.
	</p>

	<div class="columns">
		<div class="col">
			<div class="col-label is">Idun is</div>
			<div class="col-item">An open protocol spec</div>
			<div class="col-item">A vocabulary for social trust</div>
			<div class="col-item">A reference implementation</div>
			<div class="col-item">Forkable and self-hostable</div>
		</div>
		<div class="col">
			<div class="col-label is-not">Idun is not</div>
			<div class="col-item">A centralised identity provider</div>
			<div class="col-item">A replacement for eID systems</div>
			<div class="col-item">A social network</div>
			<div class="col-item">A single point of failure</div>
		</div>
	</div>
</div>

<style>
	.intro {
		font-size: 1rem;
		line-height: 1.7;
		color: var(--text-muted);
		max-width: 640px;
		margin-bottom: 1rem;
	}

	.columns {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: .5rem;
	}

	@media (max-width: 540px) {
		.columns {
			grid-template-columns: 1fr;
		}
	}

	.col {
		padding: 1rem;
		background: var(--surface);
		border-radius: 6px;
		border: 1px solid var(--border);
	}

	.col-label {
		font-size: .875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		margin-bottom: .5rem;
	}

	.col-label.is {
		color: var(--idun);
	}

	.col-label.is-not {
		color: var(--text-dim);
	}

	.col-item {
		font-size: .875rem;
		color: var(--text-muted);
		padding: .25rem 0;
	}
</style>
