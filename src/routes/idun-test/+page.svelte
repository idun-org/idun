<script lang="ts">
  let { data } = $props()
</script>
<svelte:head><title>Continue with Idun · Test</title></svelte:head>
<section lang="en">
  <h1>Continue with Idun</h1>
  <p>Test integration · example</p>
  {#if data.failed}<p role="alert">Sign-in could not be completed. Start again from this page.</p>{/if}
  {#if data.profile}
    <h2>{data.profile.name}</h2>
    <p>{data.profile.verified ? 'Identity verified in the test environment' : 'Account sign-in only · Identity not verified'}</p>
    <p>This is a separate local test profile. Existing accounts have not been linked.</p>
    <form method="POST" action="/idun-test/logout"><button type="submit">Sign out of test session</button></form>
  {:else}
    <p>Use your Idun account to sign in to this test application.</p>
    <form method="POST" action="/idun-test/login"><button type="submit">Continue with Idun</button></form>
  {/if}
</section>
<style>
  section { max-inline-size: 34rem; margin: 3rem auto; padding: 1.5rem; }
  button { font: inherit; padding: 1rem 1.5rem; min-block-size: 2.75rem; cursor: pointer; }
  button:focus-visible { outline: 0.125rem solid currentColor; outline-offset: 0.25rem; }
</style>
