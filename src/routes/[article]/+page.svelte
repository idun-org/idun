<script lang="ts">
  import EditorialArticle from '#lib/components/editorial/EditorialArticle.svelte'
  let { data } = $props()
</script>

<EditorialArticle article={data.article} />
