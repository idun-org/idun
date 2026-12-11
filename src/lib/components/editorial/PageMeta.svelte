<script lang="ts">
  let { title, description, path = '/' }: { title: string, description: string, path?: string } = $props()
  const origin = 'https://idun.org'
</script>

<svelte:head>
  <title>{title} — Idun</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={`${origin}${path}`} />
  <meta property="og:url" content={`${origin}${path}`} />
  <meta property="og:title" content={`${title} — Idun`} />
  <meta property="og:description" content={description} />
  <meta name="twitter:title" content={`${title} — Idun`} />
  <meta name="twitter:description" content={description} />
</svelte:head>
