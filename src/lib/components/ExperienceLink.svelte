<script lang="ts">
  let { experience, lang = 'en' }: { experience: { signedIn: boolean, href: string }, lang?: 'en' | 'da' } = $props()
  const t = (en: string, da: string) => lang === 'da' ? da : en
</script>

<a href={experience.href} data-sveltekit-reload data-site={experience.href === '/' || undefined}>
  {experience.href === '/' ? 'Idun.org' : experience.signedIn ? t('Your Idun', 'Dit Idun') : t('Sign in', 'Log ind')}
</a>

<style>
  a { display: inline-flex; align-items: center; justify-content: center; min-block-size: 2.75rem; padding: 0.5rem 1rem; border: 1px solid var(--text); border-radius: 0; font-family: var(--body-font); font-size: 0.875rem; font-weight: 500; line-height: 1.5; white-space: nowrap; text-decoration: none; background: var(--text); color: var(--bg); }
  a[data-site] { background: var(--bg); color: var(--text); }
  @media (hover: hover) {
    a:hover { background: var(--bg); color: var(--text); }
    a[data-site]:hover { background: var(--text); color: var(--bg); }
  }
</style>
