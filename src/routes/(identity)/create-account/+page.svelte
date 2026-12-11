<script lang="ts">
  import AccountForm from '#lib/components/AccountForm.svelte'
  let { data } = $props()
</script>
<AccountForm create lang={data.lang} configured={data.configured} mailAvailable={data.mailAvailable} query={data.continuationQuery} invalidRequest={data.invalidRequest} />
