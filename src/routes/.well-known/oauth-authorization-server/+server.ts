import { oauthProviderAuthServerMetadata } from '@better-auth/oauth-provider'
import { runtime } from '#lib/server/runtime.js'
export const GET = (event: { request: Request }) => runtime ? oauthProviderAuthServerMetadata(runtime.auth, { headers: { 'Access-Control-Allow-Origin': '*' } })(event.request) : new Response('Not configured', { status: 503 })
