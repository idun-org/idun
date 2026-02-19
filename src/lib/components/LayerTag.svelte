<script lang="ts">
	let { color, label }: { color: string; label: string } = $props();
</script>

<span class="tag" style:--tag-color={color}>
	{label}
</span>

<style>
	.tag {
		display: inline-block;
		padding: .125rem .5rem;
		border-radius: 3px;
		font-size: .75rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		background: color-mix(in srgb, var(--tag-color) 10%, transparent);
		color: var(--tag-color);
		border: 1px solid color-mix(in srgb, var(--tag-color) 25%, transparent);
	}
</style>
