// Risved's generated image starts as root. The application and its proof
// worker run as the existing Bun image user, matching the standalone image.
if (process.platform === 'linux' && process.getuid?.() === 0) {
  process.setgroups!([])
  process.setgid!(1000)
  process.setuid!(1000)
}
const entry = new URL('../build/index.js', import.meta.url).href
await import(entry)
