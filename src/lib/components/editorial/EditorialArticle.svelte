<script lang="ts">
  import PageMeta from './PageMeta.svelte'
  import Architecture from './Architecture.svelte'
  import RepositoryList from './RepositoryList.svelte'
  import IdentityFoundations from './IdentityFoundations.svelte'
  import type { getEditorialPage } from '#lib/server/editorial.js'
  let { article }: { article: NonNullable<ReturnType<typeof getEditorialPage>> } = $props()
</script>

<PageMeta title={article.title} description={article.description} path={`/${article.slug}`} />
<header class="article-heading">
  <h1>{article.title}</h1>
  <p>{article.intro}</p>
  <small>{article.readingMinutes} minute read</small>
</header>

<section class="document">
  <nav aria-label="On this page">
    <p>On this page</p>
    <ol>{#each article.contents as heading}<li><a href={`#${heading.id}`}>{heading.title}</a></li>{/each}</ol>
  </nav>
  <article class="prose">
    {#each article.blocks as block}
      {#if block.type === 'architecture'}
        <Architecture />
      {:else if block.type === 'foundations'}
        <IdentityFoundations detailed={article.slug === 'technology'} />
      {:else if block.type === 'repositories'}
        <RepositoryList />
      {:else}
        {@html block.html ?? ''}
      {/if}
    {/each}
  </article>
</section>

<aside class="article-end"><p>Want to know more about Idun?</p><a href="/project">Read about the project</a><a href="/contact">Get in touch</a></aside>

<style>
  .article-heading { max-inline-size: 63rem; padding-block: 4.5rem 3.5rem; }
  h1 { font-size: clamp(2rem, 4.5vw, 3.75rem); line-height: 1.18; letter-spacing: -0.035em; font-weight: 400; text-wrap: balance; margin: 0; max-inline-size: 25ch; }
  .article-heading > p { font-family: var(--editorial-font); font-size: clamp(1.5rem, 2.2vw, 2rem); line-height: 1.45; margin: 1.5rem 0; max-inline-size: 48ch; }
  small { font-size: 0.875rem; color: var(--text-muted); }
  .document { display: grid; grid-template-columns: 15rem minmax(0, 1fr); gap: 4.5rem; border-block-start: 1px solid var(--border); padding-block-start: 3rem; align-items: start; }
  .document > nav { position: sticky; inset-block-start: 2rem; max-block-size: calc(100svh - 4rem); overflow-y: auto; font-size: 0.875rem; }
  nav p { margin: 0 0 1rem; font-weight: 500; }
  nav ol { list-style: none; margin: 0; padding: 0; }
  nav li + li { margin-block-start: 0.75rem; }
  nav a { display: block; text-decoration: none; color: var(--text-muted); padding-block: 0.25rem; }
  nav a:hover { color: var(--text); text-decoration: underline; }
  .prose { min-inline-size: 0; max-inline-size: 47rem; }
  .article-end { display: flex; flex-wrap: wrap; gap: 1rem 2rem; border-block-start: 1px solid var(--border); padding-block: 2rem; margin-block-start: 4rem; font-size: 0.875rem; }
  .article-end p { flex: 1 1 100%; margin: 0; font-family: var(--editorial-font); font-size: 1.5rem; }
  @media (max-width: 64rem) { .document { grid-template-columns: 12rem minmax(0, 1fr); gap: 2.5rem; } }
  @media (max-width: 48rem) { .article-heading { padding-block: 3rem; } .document { grid-template-columns: 1fr; gap: 2.5rem; } .document > nav { position: static; max-block-size: none; } nav ol { columns: 2; gap: 2rem; } nav li { break-inside: avoid; } }
  @media (max-width: 28rem) { nav ol { columns: 1; } }
</style>
