<script lang="ts">
	import { credentials } from '#lib/data.js'
</script>

<div class="credentials">
	<p class="intro">
		Idun defines a vocabulary of verifiable credentials for social trust. All credentials use W3C
		Verifiable Credentials Data Model v2.0 with SD-JWT for selective disclosure.
	</p>

	{#each credentials as cred}
		<div class="cred">
			<div class="cred-name">{cred.name}</div>
			<div class="cred-grid">
				<span class="label">Issuer</span>
				<span class="value">{cred.issuer}</span>
				<span class="label">Claims</span>
				<span class="value">{cred.claims}</span>
				<span class="label">Stored</span>
				<span class="value">{cred.stored}</span>
				<span class="label">TTL</span>
				<span class="value">{cred.ttl}</span>
			</div>
		</div>
	{/each}
</div>

<style>
	.credentials {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.intro {
		font-size: 1rem;
		line-height: 1.7;
		color: var(--text-muted);
		max-width: 40rem;
		margin-bottom: 0.5rem;
	}

	.cred {
		padding: 1rem;
		background: var(--surface);
		border-radius: 0.5rem;
		border: 1px solid var(--border);
	}

	.cred-name {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--idun-light);
		font-family: 'Lilex', monospace;
		margin-bottom: 0.5rem;
	}

	.cred-grid {
		display: grid;
		grid-template-columns: 4.5rem 1fr;
		gap: 0.25rem 0.5rem;
		font-size: 0.875rem;
	}

	.label {
		color: var(--text-dim);
		font-weight: 600;
		font-size: 0.875rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		padding-top: 0.25rem;
	}

	.value {
		color: var(--text-muted);
		line-height: 1.5;
	}
</style>
