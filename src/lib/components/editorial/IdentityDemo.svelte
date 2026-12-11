<script lang="ts">
  import ContinueWithIdun from './ContinueWithIdun.svelte'
  let step = $state(0)
  let heading: HTMLHeadingElement | undefined
  function changeStep(next: number) {
    step = next
    heading?.focus()
  }
  const steps = [
    { title: 'Visit a service you like', body: 'You arrive at a publication, association or community that offers Idun sign-in.', detail: 'Example only · No service is connected' },
    { title: 'Choose Continue with Idun', body: 'The service takes you to Idun to sign in. You’ll come back to it when you’ve finished.', detail: 'The service needs a registered Idun integration' },
    { title: 'Sign in to your account', body: 'You show that you control your Idun account. This step doesn’t check your legal identity.', detail: 'Demo only · No password or email needed' },
    { title: 'Verify your identity if needed', body: 'Some services may need identity evidence from a supported wallet. That’s a separate step from signing in.', detail: 'Illustrated step · The real AltID flow still needs testing' },
    { title: 'Check what you’re sharing', body: 'This example shares a pairwise account identifier. Verification is a separate permission; connecting other identities would be another choice.', detail: 'Example permission · Account identifier' },
    { title: 'Return to the service', body: 'The service gets the information you’ve allowed and signs you in. Your posts, contacts and activity aren’t automatically shared with other services.', detail: 'End of demo · Nothing has been shared' }
  ]
</script>

<section aria-label="Continue with Idun demonstration">
  <header><span>Try the sign-in demo</span><span>{step + 1} / {steps.length}</span></header>
  <progress value={step + 1} max={steps.length} aria-label={`Step ${step + 1} of ${steps.length}`}></progress>
  <section aria-live="polite" aria-atomic="true">
    <h3 bind:this={heading} tabindex="-1">{steps[step].title}</h3>
    <p>{steps[step].body}</p>
    <small>{steps[step].detail}</small>
  </section>
  {#if step === 0}
    <ContinueWithIdun onclick={() => changeStep(1)} />
  {:else}
    <nav aria-label="Demonstration controls">
      <button type="button" onclick={() => changeStep(step - 1)}>Back</button>
      <button type="button" onclick={() => changeStep(step === steps.length - 1 ? 0 : step + 1)}>{step === steps.length - 1 ? 'Start again' : 'Next step'}</button>
    </nav>
  {/if}
  <footer>This demo doesn’t ask for personal information, share data or sign you in.</footer>
</section>

<style>
  header, footer { font-family: var(--interface-font); }
  section[aria-label] { border: 1px solid var(--border); padding: 2rem; }
  header { display: flex; justify-content: space-between; gap: 1rem; font-size: 0.75rem; }
  progress { display: block; appearance: none; inline-size: 100%; block-size: 0.25rem; border: 0; background: var(--border); accent-color: var(--text); margin-block: 1rem 2rem; }
  progress::-webkit-progress-bar { background: var(--border); } progress::-webkit-progress-value { background: var(--text); } progress::-moz-progress-bar { background: var(--text); }
  section[aria-live] { min-block-size: 13.5rem; }
  h3 { font-weight: 400; font-size: 1.5rem; line-height: 1.35; margin: 0 0 1rem; text-wrap: balance; }
  p { font-family: var(--editorial-font); font-size: 1.25rem; line-height: 1.55; margin: 0 0 1rem; }
  small { font-size: 0.75rem; display: block; margin-block-end: 1.5rem; }
  nav { display: flex; justify-content: space-between; gap: 1rem; }
  button { font: inherit; font-size: 0.875rem; border: 1px solid var(--text); padding: 1rem 1rem; background: var(--bg); color: var(--text); cursor: pointer; min-block-size: 2.75rem; }
  button:last-child { background: var(--text); color: var(--bg); }
  button:hover { text-decoration: underline; text-underline-offset: 0.2em; }
  footer { margin-block-start: 1.5rem; font-size: 0.75rem; line-height: 1.7; color: var(--text-muted); }
  @media (max-width: 32rem) { section[aria-label] { padding: 1.25rem; } section[aria-live] { min-block-size: 17rem; } }
</style>
