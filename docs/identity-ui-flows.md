# Idun sign-in and identity flows

The identity screens preserve Idun’s existing Lilex typography, navy/white palette, square controls and light/dark color tokens. The AltID action retains its separate Inter typography and rounded treatment. All screens support Danish and English. Identity routes have their own compact top spacing; the public website keeps its existing spacing.

## Sign-in and account creation

A user starts from a registered application or goes directly to Idun. For an application request, Idun validates Better Auth’s signed query and the exact registered callback before displaying the application’s name and host. An unsigned, caller-supplied client name or callback is never used as trusted context.

Password sign-in and email-link sign-in are separate modes of one form. Choosing an email link removes the password field and leaves native email validation in place. Switching methods preserves the email address. Account creation explains email confirmation and the 12-character password requirement. Sending a confirmation or sign-in link produces a dedicated email screen with the destination address, expiry, spam-folder help and a way to request another link.

The signed application query survives registration, language switching, email callbacks, consumed-link errors and password recovery. An expired application request requires a new sign-in from that application. Password recovery can still finish using its independent valid reset token, even if the application request has expired. After a successful password reset, the form is replaced by confirmation and the reset token is removed from the visible URL. The reset itself uses Better Auth’s one-time token validation.

Client-side forms declare POST as their fallback method so passwords cannot fall back to a GET query when JavaScript is unavailable. The page explains that JavaScript is required for authentication and wallet handoff.

After authentication, `/auth/resume` automatically continues the validated request. It does not grant consent. Better Auth still sends an unverified user to verification when required, or to the application’s permission screen. A retry/recovery screen handles an expired continuation.

If email is unconfigured, email-based actions and registration are disabled with an explanation. Existing accounts can still use password sign-in when authentication is configured.

## Identity verification

The user sees the Idun account being verified. When an application requires identity, the screen says so; direct account verification explains that verification is optional for Idun itself. The configured recipient name is shown so the user can check it in AltID.

```mermaid
flowchart TD
  Application[Continue with Idun] --> SignIn[Sign in or create account]
  SignIn --> Required{Valid identity required?}
  Required -->|Already suitable or not required| Permissions[Review application permissions]
  Required -->|Verification needed| Prepare[Use AltID on this phone]
  Prepare --> Pending[Open AltID and share]
  Pending --> Received[Presentation received]
  Received --> Return[AltID returns to the initiating browser]
  Return --> Verified[Server confirms persisted verification]
  Verified --> Permissions
  Pending --> Recovery[Cancelled, expired or unsuccessful]
  Received --> Recovery
  Recovery --> Prepare
  Recovery --> Denied[Cancel sign-in and return without access]
  Permissions -->|Allow| Callback[Registered application callback]
  Permissions -->|Decline| Denied
```

| State | Visible behavior and next action |
| --- | --- |
| Ready | Phone instructions, current account and configured recipient; start AltID when available. |
| Pending | Wallet handoff link while held in this page, expiry time, cancellation and browser-return help. A refreshed page offers cancellation/restart if it no longer has the link. |
| Received | Explicitly asks the user to return through AltID to the original browser. Receipt alone is never shown as verification success. |
| Connection interrupted | Automatic status retry with a manual check option; it does not label the proof invalid merely because a request failed. |
| Session ended | Sign in again before starting a new verification. |
| Expired | Explains the three-minute expiry and allows a new request. |
| Cancelled | Confirms that verification was not completed and allows retry. |
| Failed | Explains how to retry with the ordinary browser used with AltID. |
| Verified | Shows the account, test-only status where applicable, privacy explanation and continuation to application permissions. Only server-loaded identity data enables this state. |
| Invalid application request | Explains how to restart from the application without trusting a changed callback. |

Polling aborts on navigation, cancellation or transaction change and ignores late responses. A poll response reporting completion causes a fresh server load; neither a URL success flag nor the intermediate received state confers verification.

After cancelling an active verification, users can cancel application sign-in and return through Better Auth’s denial response. This returns `access_denied` and the original OAuth state to the exact registered callback, without an authorization code.

## Desktop limitation

This version offers same-device PID verification. The computer help explains how to start from the application on the phone and sign in to the same Idun account. It does not display a desktop QR or promise that verification on the phone will complete the desktop browser’s transaction.

AltID 1.0.2 §4.3.1.1 requires same-device with redirect for PID unless the verifier’s phishing resistance does not rely on that session binding; proximity is its example. It also recommends against cross-device sensitive presentations. The exception means this is not a categorical prohibition of every cross-device design. It does not establish animated QR as an approved remote-PID alternative. The proposed MitID-style remote flow remains a question for DIGST and a separate security design, rather than a UI switch.

## Consent and connected applications

Consent names the application and its actual registered callback host, shows the signed-in account and describes only requested permissions in ordinary language. Identity consent explains that the application gets Idun’s status, without the original AltID proof or CPR number. Allow and decline are distinct actions. The account page uses the same descriptions for granted permissions.

Disconnection first explains its effect inline. It removes consent and revokes stored access/refresh tokens. The success message explains that an application’s independent sessions and data may remain. A failed operation has a retry message.

The account route uses `Referrer-Policy: same-origin`: native form submissions under `no-referrer` were observed to send `Origin: null` in Safari and fail the strict origin check. Same-origin policy keeps account URLs out of external referrers while permitting a valid native form POST. Origin checking remains strict; sign-in, email, authorization and verification routes retain `no-referrer`. All sensitive routes retain `no-store`.

## Validation — 10 December 2026

Five added integration tests use the pinned Better Auth/OAuth Provider 1.7.30 and real PostgreSQL to check signed-query navigation, language switching, email-link success/reuse failure, password reset and replay rejection, consent refusal, and refusal directly from required verification. Together with the existing suites, 26 tests pass. Type checking reports no errors or warnings; the production build passes.

Local HTTP checks against the built Bun server (with matching `ORIGIN` and `IDUN_ORIGIN`) verified language-cookie precedence, invalid-request recovery, signed-out redirects, all five unfinished verification states, client-supplied success rejection, authenticated cancellation, wrong-origin rejection, error-page rendering and cache/referrer protections.

Safari checks used one synthetic account, a local SMTP sink, two manually registered synthetic staging callback hosts and isolated test databases. Actual browser interactions covered password sign-in, email-link delivery and sign-in, recovery email delivery, cancellation, and native connected-application disconnection. The disconnected opaque access token was subsequently rejected by UserInfo with HTTP 401. UI-only database fixtures exercised pending, received, expired, failed and verified screens. Those fixtures are not genuine wallet proofs and are not exposed by a production preview route.

Rendered screens were inspected at 320, 390 and 1024 CSS-pixel viewport widths. Narrow-screen account/recipient details now stack, and long email addresses wrap. Account creation, authentication, verification, consent and recovery were reviewed in Danish and English where noted during the checks. This is a focused Safari/HTTP review, not a complete screen-reader, cross-browser or real-phone accessibility certification. Automated continuation after authentication was also checked in Safari against a required-verification request.

No genuine AltID wallet presentation was completed. Remaining acceptance work includes real iOS/Android wallet handoff and return, private/in-app browser behavior, cancellation from the wallet, external email delivery, official AltID asset acceptance and DIGST’s answer on remote PID QR. No production deployment or live Inlägg BankID changes were made.
