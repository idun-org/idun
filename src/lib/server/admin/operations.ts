import { readFile, stat } from 'node:fs/promises'
import type { IdunConfig } from '../config'

export type PdsSnapshot = {
  version: 1
  generatedAt: string
  healthy: boolean
  checksPassed: boolean
  backup: { createdAt: string, verifiedAt: string }
  storage: { bucket: string, region: string, bytes: number, objects: number, checkedAt: string }
  disk: { usedPercent: number }
  tls: { expiresAt: string | null }
  alertsConfigured: boolean
}
export type OperationsStatus = { state: 'unconfigured' | 'unavailable' | 'stale' | 'ok' | 'attention', snapshot: PdsSnapshot | null }
const date = (value: unknown): value is string => typeof value === 'string' && value.length <= 40 && Number.isFinite(Date.parse(value))
const past = (value: unknown): value is string => date(value) && Date.parse(value) < Date.now() + 300000
const number = (value: unknown, maximum: number): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= maximum

export async function operationsStatus(config: IdunConfig, transport: typeof fetch = fetch): Promise<OperationsStatus> {
  if (!config.operationsTokenFile) return { state: 'unconfigured', snapshot: null }
  try {
    const info = await stat(config.operationsTokenFile)
    if (!info.isFile() || (info.mode & 0o077) !== 0 || info.size > 4096) throw new Error()
    const password = (await readFile(config.operationsTokenFile, 'utf8')).trim()
    if (!/^[A-Za-z0-9_-]{43,128}$/.test(password)) throw new Error()
    const response = await transport(config.operationsStatusUrl, { redirect: 'error', signal: AbortSignal.timeout(5000), cache: 'no-store', headers: { Authorization: `Basic ${Buffer.from(`idun:${password}`).toString('base64')}`, Accept: 'application/json' } })
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error()
    const reader = response.body?.getReader()
    if (!reader) throw new Error()
    const chunks: Uint8Array[] = []
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      if (size > 16384) { await reader.cancel()
        throw new Error() }
      chunks.push(value)
    }
    const bytes = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) { bytes.set(chunk, offset)
      offset += chunk.length }
    const value = JSON.parse(new TextDecoder().decode(bytes))
    if (value.version !== 1 || !past(value.generatedAt) || typeof value.healthy !== 'boolean' || typeof value.checksPassed !== 'boolean' || typeof value.alertsConfigured !== 'boolean' ||
      !past(value.backup?.createdAt) || !past(value.backup?.verifiedAt) || !past(value.storage?.checkedAt) || (value.tls?.expiresAt !== null && !date(value.tls?.expiresAt)) ||
      !number(value.storage?.bytes, Number.MAX_SAFE_INTEGER) || !Number.isSafeInteger(value.storage?.objects) || value.storage.objects < 0 ||
      !number(value.disk?.usedPercent, 100) || typeof value.storage?.bucket !== 'string' || !/^[a-z0-9-]{3,63}$/.test(value.storage.bucket) ||
      !['fsn1', 'hel1', 'nbg1'].includes(value.storage.region)) throw new Error()
    // Explicit allowlist: an upstream status file can never add secrets to HTML.
    const snapshot: PdsSnapshot = { version: 1, generatedAt: value.generatedAt, healthy: value.healthy, checksPassed: value.checksPassed,
      backup: { createdAt: value.backup.createdAt, verifiedAt: value.backup.verifiedAt },
      storage: { bucket: value.storage.bucket, region: value.storage.region, bytes: value.storage.bytes, objects: value.storage.objects, checkedAt: value.storage.checkedAt },
      disk: { usedPercent: value.disk.usedPercent }, tls: { expiresAt: value.tls.expiresAt }, alertsConfigured: value.alertsConfigured }
    const age = (value: string) => Date.now() - Date.parse(value)
    if (age(snapshot.generatedAt) > 15 * 60000) return { state: 'stale', snapshot }
    const healthy = snapshot.healthy && snapshot.checksPassed && snapshot.alertsConfigured && age(snapshot.backup.createdAt) <= 26 * 3600000 && age(snapshot.backup.verifiedAt) <= 26 * 3600000 &&
      age(snapshot.storage.checkedAt) <= 2 * 3600000 && snapshot.disk.usedPercent < 80 && snapshot.storage.bytes < 800000000000 && snapshot.tls.expiresAt !== null && Date.parse(snapshot.tls.expiresAt) - Date.now() >= 14 * 86400000
    return { state: healthy ? 'ok' : 'attention', snapshot }
  } catch { return { state: 'unavailable', snapshot: null } }
}
