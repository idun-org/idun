import type { LayoutServerLoad } from './$types'

export const load: LayoutServerLoad = ({ locals, url, setHeaders }) => {
  // The public masthead is personalised too. Never share its sign-in state
  // through an HTML/data cache, or serialize the private account to show it.
  setHeaders({ 'cache-control': 'private, no-store' })
  const signedIn = Boolean(locals.user && locals.session)
  const inExperience = /^\/(account|admin|verify|consent|auth|sign-in|create-account|idun-test)(\/|$)/.test(url.pathname)
  return { experience: { signedIn, href: signedIn ? inExperience ? '/' : '/account' : '/sign-in' } }
}
