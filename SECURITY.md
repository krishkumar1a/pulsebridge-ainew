# Security Policy

## Client-Side API Key Handling
- PulseBridge AI runs as a zero-backend static web application.
- Any user-supplied Google Gemini API key is stored strictly in the browser's `localStorage` and transmitted only over HTTPS directly to `https://generativelanguage.googleapis.com`.
- No API keys or personal health inputs are persisted to third-party databases or analytics trackers.

## HTTP Security Headers
Production deployments via `vercel.json` enforce:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`

## Reporting a Vulnerability
Please open a GitHub issue or contact the maintainer if you discover any security or privacy concern.
