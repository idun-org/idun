<script lang="ts">
	import { credentials } from '$lib/data';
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
		gap: 10px;
	}

	.intro {
		font-size: 13px;
		line-height: 1.7;
		color: var(--text-muted);
		max-width: 640px;
		margin-bottom: 4px;
	}

	.cred {
		padding: 14px 16px;
		background: var(--surface);
		border-radius: 6px;
		border: 1px solid var(--border);
	}

	.cred-name {
		font-size: 13px;
		font-weight: 600;
		color: var(--idun-light);
		font-family: 'JetBrains Mono', monospace;
		margin-bottom: 8px;
	}

	.cred-grid {
		display: grid;
		grid-template-columns: 70px 1fr;
		gap: 4px 12px;
		font-size: 12px;
	}

	.label {
		color: var(--text-dim);
		font-weight: 600;
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		padding-top: 2px;
	}

	.value {
		color: var(--text-muted);
		line-height: 1.5;
	}
</style>
