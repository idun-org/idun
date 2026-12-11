import { idunIconPath } from '#lib/brand.js'

export const badgeSizes = [32, 40, 48, 56] as const
export const badgeTypeSizes = { 32: 14, 40: 16, 48: 20, 56: 24 } as const
export const badgeLabel = 'Continue with Idun'
export type BadgeHeight = typeof badgeSizes[number]
export type BadgeOptions = { height: BadgeHeight, radius: number, theme: 'black' | 'white' }

export function defaultBadgeTheme(): BadgeOptions['theme'] {
  const scheme = getComputedStyle(document.documentElement).colorScheme
  const dark = scheme === 'dark' || (scheme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  return dark ? 'black' : 'white'
}

const badgeDimensions = {
  32: { icon: 20, gap: 8, padding: 12 },
  40: { icon: 24, gap: 8, padding: 16 },
  48: { icon: 28, gap: 12, padding: 16 },
  56: { icon: 32, gap: 12, padding: 20 }
} as const

export function badgeMetrics({ height, radius, theme }: BadgeOptions) {
  const dimensions = badgeDimensions[height]
  const typeSize = badgeTypeSizes[height]
  const textWidth = badgeLabel.length * typeSize * 0.6
  const width = Math.ceil((dimensions.padding * 2 + dimensions.icon + dimensions.gap + textWidth) / 4) * 4
  return {
    height, typeSize, textWidth, width,
    radius: Math.max(8, Math.min(Math.round(radius / 4) * 4, height / 2)),
    ...dimensions,
    background: theme === 'black' ? '#000' : '#fff',
    foreground: theme === 'black' ? '#fff' : '#000'
  }
}

export function badgeStyle(options: BadgeOptions) {
  const m = badgeMetrics(options)
  return `display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; width: ${m.width / 16}rem; height: ${m.height / 16}rem; padding: 0 ${m.padding / 16}rem; gap: ${m.gap / 16}rem; border: 0; border-radius: ${m.radius / 16}rem; background: ${m.background}; color: ${m.foreground}; font-family: 'Lilex', ui-monospace, monospace; font-size: ${m.typeSize / 16}rem; font-weight: 500; line-height: 1; letter-spacing: 0; white-space: nowrap; text-decoration: none;`
}

export function badgeHtml(options: BadgeOptions) {
  const icon = badgeMetrics(options).icon / 16
  return `<a href="/sign-in" style="${badgeStyle(options)}">\n  <svg viewBox="0 0 1600 1600" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="width: ${icon}rem; height: ${icon}rem; flex-shrink: 0;">\n    <path d="${idunIconPath}" fill-rule="evenodd" clip-rule="evenodd" fill="currentColor" />\n  </svg>\n  <span>${badgeLabel}</span>\n</a>`
}

export function badgeSvg(options: BadgeOptions, fontData: string) {
  const m = badgeMetrics(options)
  const width = m.width
  const contentStart = (width - m.icon - m.gap - m.textWidth) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width / 16}rem" height="${m.height / 16}rem" viewBox="0 0 ${width} ${m.height}" role="img" aria-label="${badgeLabel}">
  <style>@font-face { font-family: Lilex; src: url(data:font/woff2;base64,${fontData}) format('woff2'); font-weight: 500; }</style>
  <rect width="${width}" height="${m.height}" rx="${m.radius}" fill="${m.background}" />
  <svg x="${contentStart}" y="${(m.height - m.icon) / 2}" width="${m.icon}" height="${m.icon}" viewBox="0 0 1600 1600"><path d="${idunIconPath}" fill-rule="evenodd" clip-rule="evenodd" fill="${m.foreground}" /></svg>
  <text x="${contentStart + m.icon + m.gap}" y="${m.height / 2}" dominant-baseline="central" fill="${m.foreground}" font-family="Lilex, monospace" font-size="${m.typeSize}" font-weight="500">${badgeLabel}</text>
</svg>`
}
