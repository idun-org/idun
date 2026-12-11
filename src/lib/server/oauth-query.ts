import { verifyOAuthQueryParams } from '@better-auth/oauth-provider'
import type { IdunAuth } from './auth-core'

export async function signedOAuthQuery(url: URL, auth: IdunAuth) {
  const params = url.searchParams
  if (!params.has('sig')) return ''
  const names = new Set(['sig', 'ba_param', ...params.getAll('ba_param')])
  const signed = new URLSearchParams([...params].filter(([key]) => names.has(key))).toString()
  const { secret } = await auth.$context
  if (!await verifyOAuthQueryParams(signed, secret)) throw new Error('Authorization request expired or changed')
  return signed
}
