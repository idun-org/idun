<script lang="ts">
  import PageMeta from '#lib/components/editorial/PageMeta.svelte'
  import IdunBadge from '#lib/components/docs/IdunBadge.svelte'
  import { badgeSizes, badgeTypeSizes, badgeHtml, badgeSvg, defaultBadgeTheme, type BadgeHeight } from '#lib/badge.js'
  import badgeFontUrl from '@fontsource/lilex/files/lilex-latin-500-normal.woff2?url'

  let height = $state<BadgeHeight>(40)
  let radius = $state(8)
  let theme = $state<'black' | 'white'>('white')
  let pageTheme = $state<'black' | 'white'>('white')
  let message = $state('')
  let downloading = $state(false)
  let codeField: HTMLTextAreaElement
  let fontData: string | undefined
  let typeSize = $derived(badgeTypeSizes[height])
  let options = $derived({ height, radius, theme })
  let markup = $derived(badgeHtml(options))

  $effect(() => {
    const initialTheme = defaultBadgeTheme()
    pageTheme = initialTheme
    theme = initialTheme
  })

  function changeSize(event: Event) {
    height = Number((event.currentTarget as HTMLSelectElement).value) as BadgeHeight
    radius = Math.min(radius, height / 2)
    message = ''
  }

  async function copyMarkup() {
    try {
      await navigator.clipboard.writeText(markup)
      message = 'HTML copied'
    } catch {
      codeField.focus()
      codeField.select()
      message = 'Select and copy the HTML below. Clipboard access wasn’t available.'
    }
  }

  async function downloadSvg() {
    downloading = true
    message = ''
    const selection = { ...options }
    try {
      if (!fontData) {
        const response = await fetch(badgeFontUrl)
        if (!response.ok) throw new Error('Font could not be loaded')
        const bytes = new Uint8Array(await response.arrayBuffer())
        fontData = btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))
      }
      const url = URL.createObjectURL(new Blob([badgeSvg(selection, fontData)], { type: 'image/svg+xml' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `idun-badge-${selection.height}-${selection.theme}.svg`
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      message = 'SVG prepared for download'
    } catch {
      message = 'The SVG couldn’t be downloaded. Please try again.'
    } finally {
      downloading = false
    }
  }
</script>

<PageMeta title="Continue with Idun badge" description="Choose a Continue with Idun badge in four sizes, black or white, with corners from 8px to a pill shape. Copy HTML or download an SVG." path="/docs/badge" />

<header>
  <h1>Continue with Idun badge</h1>
  <p>Make the badge fit your site, then copy the HTML or download an SVG.</p>
</header>

<section class="builder" aria-label="Badge builder">
  <figure class="preview" data-theme={theme}>
    <figcaption>Live preview</figcaption>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (The scrollable preview needs keyboard focus.) -->
    <p tabindex="0" role="region" aria-label="Badge preview, scroll horizontally if needed"><IdunBadge {...options} /></p>
    <small>{height}px high · {typeSize}px type · {radius}px corners{radius === height / 2 ? ' (50%)' : ''}</small>
  </figure>

  <form onsubmit={event => event.preventDefault()}>
    <label for="badge-height">Badge size
      <select id="badge-height" value={height} oninput={changeSize}>
        {#each badgeSizes as size}<option value={size}>{size}px / {badgeTypeSizes[size]}px type</option>{/each}
      </select>
    </label>
    <label for="badge-colour">Colours
      <select id="badge-colour" bind:value={theme} oninput={() => message = ''}>
        <option value="black">White on black</option>
        <option value="white">Black on white</option>
      </select>
    </label>
    <label for="badge-corners">Corners <output for="badge-corners">{radius === height / 2 ? '50% · Pill' : `${radius}px`}</output>
      <input id="badge-corners" type="range" min="8" max={height / 2} step="4" bind:value={radius} oninput={() => message = ''} />
    </label>
    <p class="range-labels"><span>8px</span><span>50%</span></p>
  </form>
</section>

<section class="exports" aria-labelledby="use-badge">
  <h2 id="use-badge">Use your badge</h2>
  <p>Replace <code>/sign-in</code> in the HTML with the address that starts Idun sign-in on your site. The badge provides the appearance; your site still needs an Idun integration.</p>
  <nav aria-label="Badge exports">
    <button type="button" onclick={copyMarkup}>Copy HTML</button>
    <button type="button" onclick={downloadSvg} disabled={downloading}>{downloading ? 'Preparing SVG…' : 'Download SVG'}</button>
    <a href="/idun-icon.svg" download="idun-icon.svg">Download icon</a>
  </nav>
  <p class="feedback" role="status">{message}</p>
  <label for="badge-html">HTML</label>
  <textarea id="badge-html" bind:this={codeField} value={markup} readonly spellcheck="false" rows="8" aria-describedby="font-note"></textarea>
  <p id="font-note"><small>The badge uses Lilex. The SVG includes the font; the HTML uses Lilex when available, with a monospace fallback.</small></p>
</section>

<section class="sizes" aria-labelledby="all-sizes">
  <h2 id="all-sizes">All four sizes</h2>
  <p>Each height has a matching type size: 32/14, 40/16, 48/20 and 56/24. These examples use your chosen corner rounding.</p>
  {#each badgeSizes as size}
    <figure>
      <figcaption>{size}px high / {badgeTypeSizes[size]}px type</figcaption>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex (The scrollable badge example needs keyboard focus.) -->
      <p tabindex="0" role="region" data-theme={pageTheme} aria-label={`${size}px ${pageTheme === 'white' ? 'black on white' : 'white on black'} badge, scroll horizontally if needed`}><IdunBadge height={size} radius={radius === height / 2 ? size / 2 : radius} theme={pageTheme} /></p>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex (The scrollable badge example needs keyboard focus.) -->
      <p tabindex="0" role="region" data-theme={pageTheme === 'white' ? 'black' : 'white'} aria-label={`${size}px ${pageTheme === 'white' ? 'white on black' : 'black on white'} badge, scroll horizontally if needed`}><IdunBadge height={size} radius={radius === height / 2 ? size / 2 : radius} theme={pageTheme === 'white' ? 'black' : 'white'} /></p>
    </figure>
  {/each}
</section>

<style>
  section { margin-block-start: 2.5rem; border-block-start: 1px solid var(--border); padding-block-start: 2rem; }
  .builder { display: grid; grid-template-columns: minmax(0, 1fr) 15rem; gap: 2rem; }
  figure { margin: 0; min-inline-size: 0; }
  figcaption, label, small, output, .range-labels { font-size: 0.875rem; }
  .preview { display: flex; flex-direction: column; border: 1px solid var(--border); padding: 1.25rem; }
  [data-theme='white'] { background: #000; color: #fff; --text: #fff; --text-muted: #fff; }
  [data-theme='black'] { background: #fff; color: #000; --text: #000; --text-muted: #000; }
  .preview > p { display: flex; align-items: center; overflow-x: auto; margin: auto 0; padding-block: 2rem; min-block-size: 10rem; }
  .preview > p :global(> span) { margin-inline: auto; flex-shrink: 0; }
  .preview > small { color: var(--text-muted); }
  form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; align-content: start; }
  label { display: block; }
  select { appearance: none; display: block; inline-size: 100%; min-block-size: 2.75rem; margin-block-start: 0.5rem; border: 1px solid var(--border); border-radius: 0; padding: 0.5rem 1.75rem 0.5rem 0.5rem; font: inherit; color: var(--text); background: var(--bg) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='m4 6 4 4 4-4' stroke='%230c1534' stroke-width='1.5'/%3E%3C/svg%3E") no-repeat right 0.5rem center / 1rem; cursor: pointer; }
  input { display: block; inline-size: 100%; margin: 0.5rem 0 0; min-block-size: 2.75rem; accent-color: var(--text); cursor: pointer; }
  output { float: inline-end; }
  .range-labels { display: flex; justify-content: space-between; margin: -1rem 0 0; color: var(--text-muted); }
  section > p { font-family: var(--editorial-font); font-size: 1.25rem; line-height: 1.6; margin: 0 0 1.5rem; }
  code { font-family: var(--interface-font); font-size: 0.85em; }
  nav { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }
  button, nav a { display: inline-flex; align-items: center; justify-content: center; min-block-size: 2.75rem; padding: 0.75rem 1rem; font: inherit; font-size: 0.875rem; border: 1px solid var(--text); border-radius: 0; background: var(--bg); color: var(--text); text-decoration: none; cursor: pointer; }
  button:first-child { background: var(--text); color: var(--bg); }
  button:hover, nav a:hover { text-decoration: underline; text-underline-offset: 0.25em; }
  button:disabled { opacity: 0.6; cursor: wait; }
  .feedback { min-block-size: 1.75rem; font: inherit; font-size: 0.875rem; margin: 0.75rem 0; }
  textarea { display: block; inline-size: 100%; margin-block-start: 0.5rem; resize: vertical; border: 1px solid var(--border); border-radius: 0; background: var(--bg); color: var(--text); font-family: var(--interface-font); font-size: 0.75rem; line-height: 1.6; padding: 1rem; tab-size: 2; }
  #font-note { margin-block-start: 0.75rem; line-height: 1.5; }
  .sizes > figure { display: grid; gap: 1.5rem; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); padding-block: 1.5rem; border-block-start: 1px solid var(--border); }
  .sizes figcaption { grid-column: 1 / -1; }
  .sizes figure p { display: flex; align-items: center; overflow-x: auto; padding: 1.5rem; min-block-size: 7rem; margin: 0; }
  .sizes figure p :global(> span) { margin-inline: auto; flex-shrink: 0; }
  @media (max-width: 62rem) { .builder { grid-template-columns: minmax(0, 1fr); } .sizes > figure { grid-template-columns: minmax(0, 1fr); } }
  @media (max-width: 28rem) { nav { align-items: stretch; } nav > * { flex: 1 1 auto; } .preview { padding: 1rem; } }
</style>
