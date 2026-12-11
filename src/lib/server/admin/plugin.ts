import { admin } from 'better-auth/plugins'
import { defaultAc, userAc } from 'better-auth/plugins/admin/access'

// Admin operations run through bounded, audited server actions. Raw session
// tokens and unrestricted plugin management APIs are never exposed to browsers.
export const adminApiPaths = ['set-role', 'get-user', 'create-user', 'update-user', 'list-users', 'list-user-sessions', 'unban-user', 'ban-user', 'impersonate-user', 'stop-impersonating', 'revoke-user-session', 'revoke-user-sessions', 'remove-user', 'set-user-password', 'has-permission'].map(path => `/admin/${path}`)
export const adminPlugin = () => admin({
  defaultRole: 'user',
  roles: { admin: defaultAc.newRole({ user: ['get', 'list', 'ban'], session: ['revoke'] }), user: userAc },
  bannedUserMessage: 'This Idun account is suspended. Contact security@idun.org for help.'
})
