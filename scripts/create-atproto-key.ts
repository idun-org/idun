import { randomBytes, randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { generateKeyPair, exportJWK } from 'jose'

const path = process.argv[2]
if (!path) throw new Error('Provide a new private key-file path outside the repository')
const target = resolve(path)
if (target.startsWith(resolve('.') + '/')) throw new Error('Keep private keys outside the repository')
const { privateKey } = await generateKeyPair('ES256', { extractable: true })
const signingKey = { ...await exportJWK(privateKey), alg: 'ES256', use: 'sig', kid: randomUUID() }
await mkdir(dirname(target), { recursive: true, mode: 0o700 })
await writeFile(target, JSON.stringify({ signingKey, stateSecret: randomBytes(32).toString('hex') }), { flag: 'wx', mode: 0o600 })
console.log('Created private AT Protocol client material with permissions 0600. Existing material is never overwritten.')
