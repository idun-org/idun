import * as env from '$app/env/private'
import { createRelyingParty, readRelyingPartyConfig } from '@idun/relying-party/server'
const config = readRelyingPartyConfig(env, 'example')
export const idunRp = config ? createRelyingParty(config) : null
