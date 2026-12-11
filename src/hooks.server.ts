import type { Handle, HandleServerError } from '@sveltejs/kit/hooks'
import { config, runtime } from '#lib/server/runtime.js'

export const handle: Handle = async ({ event, resolve }) => {
  const path = event.url.pathname
  const sensitive = /^\/(api|admin(?:\/|$)|sign-in|create-account|consent|account|verify|auth\/|idun-test)/.test(path)
  let response: Response
  event.locals.user = null
  event.locals.session = null
  try {
    if (path.startsWith('/api/auth/')) {
      response = runtime ? await runtime.auth.handler(event.request) : new Response('Authentication is not configured', { status: 503 })
    } else {
      if (runtime) {
        try {
          const session = await runtime.auth.api.getSession({ headers: event.request.headers })
          event.locals.user = session?.user ?? null
          event.locals.session = session?.session ?? null
        } catch (issue) {
          // Public reading remains available if a session cannot be resolved.
          // Protected routes retain their existing fail-closed behaviour.
          if (sensitive) throw issue
        }
      }
      response = await resolve(event)
    }
  } catch {
    console.error(JSON.stringify({ event: 'request_failed', category: path.startsWith('/api/auth/') ? 'authentication' : 'application' }))
    response = new Response('The request could not be completed. Please try again.', { status: 503 })
  }
  if (sensitive) {
    response.headers.set('Cache-Control', 'no-store')
    // Native form POSTs can send Origin: null under no-referrer (including Safari).
    // The account page has no authorization/email tokens; same-origin still hides
    // its URL from external sites and preserves strict origin checks for its form.
    response.headers.set('Referrer-Policy', path === '/admin' || path.startsWith('/admin/') || path === '/account' || (path.startsWith('/account/') && !path.endsWith('/callback')) ? 'same-origin' : 'no-referrer')
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('Content-Security-Policy', "frame-ancestors 'none'; base-uri 'self'; form-action 'self'")
  }
  response.headers.set('X-Content-Type-Options', 'nosniff')
  if (config.origin.startsWith('https:')) response.headers.set('Strict-Transport-Security', 'max-age=31536000')
  return response
}

export const handleError: HandleServerError = () => {
  console.error(JSON.stringify({ event: 'application_error' }))
  return { message: 'The service is temporarily unavailable. Please try again.' }
}
