// Risved's generated image starts as root. The application and its proof
// worker run as the existing Bun image user, matching the standalone image.
if (process.platform === 'linux' && process.getuid?.() === 0) {
  process.setgroups!([])
  process.setgid!(1000)
  process.setuid!(1000)
}
const entry = new URL('../build/index.js', import.meta.url).href
await import(entry)

// The deployed POC has one application process. Keep expiry maintenance local:
// Risved's HTTP-only scheduler cannot authenticate the existing CLI operation.
let cleaning = false
async function cleanup() {
  if (cleaning) return
  cleaning = true
  try {
    const job = Bun.spawn([process.execPath, 'scripts/cleanup.ts'], {
      stdout: 'inherit', stderr: 'ignore', timeout: 45000, killSignal: 'SIGKILL'
    })
    if (await job.exited !== 0) console.warn(JSON.stringify({ event: 'idun_cleanup_failed' }))
  } catch { console.warn(JSON.stringify({ event: 'idun_cleanup_failed' })) }
  finally { cleaning = false }
}
void cleanup()
setInterval(() => { void cleanup() }, 60000).unref()
