<script lang="ts">
  import IdunIcon from '#lib/components/IdunIcon.svelte'
  import { badgeLabel, badgeMetrics, badgeStyle, type BadgeOptions } from '#lib/badge.js'
  let { height = 40, radius = 8, theme = 'black' }: Partial<BadgeOptions> = $props()
  let options = $derived({ height, radius, theme })
</script>

<span style={badgeStyle(options)}>
  <IdunIcon size={`${badgeMetrics(options).icon / 16}rem`} />
  <span>{badgeLabel}</span>
</span>
