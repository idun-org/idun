import { createAuthClient } from 'better-auth/svelte'
import { magicLinkClient } from 'better-auth/client/plugins'
import { oauthProviderClient } from '@better-auth/oauth-provider/client'
export const authClient = createAuthClient({ plugins: [magicLinkClient(), oauthProviderClient()] })
