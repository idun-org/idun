<script lang="ts">
  import { idunIconPath } from '#lib/brand.js'
  let { size = '1.5rem' }: { size?: string } = $props()
</script>

<svg viewBox="0 0 1600 1600" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={`inline-size: ${size}; block-size: ${size}; flex-shrink: 0;`}>
  <path d={idunIconPath} fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" />
</svg>
