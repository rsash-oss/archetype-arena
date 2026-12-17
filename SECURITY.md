# Security Policy — ApexStat (Archetype Arena Engine)

## Implemented Client-Side Security Controls

1. **Strict Content Security Policy (CSP)**:
   - Configured via `<meta http-equiv="Content-Security-Policy">` in `index.html`.
   - Restricts `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, and allows network requests strictly to trusted origins (Wikipedia/Wikimedia REST APIs, Hugging Face / jsDelivr for local ONNX TTS weights, and optional user-supplied ElevenLabs/OpenAI endpoints).
2. **Referrer & External Link Protection**:
   - `referrer` policy set to `strict-origin-when-cross-origin`.
   - All outbound links validate `https:` protocol via `isSafeExternalUrl()` and include `rel="noopener noreferrer"`.
3. **Ephemeral Session-Only API Keys**:
   - Optional BYOK TTS API keys are stored strictly in `window.sessionStorage` (cleared automatically when the browser tab closes) and scrubbed from `localStorage`.
   - For multi-user production deployments, proxy third-party API keys through a backend edge function (e.g., Supabase Edge Functions / Cloudflare Workers) rather than client-side keys.
4. **Media Upload Validation**:
   - Custom audio/music uploads are checked against an explicit audio MIME/extension allowlist and capped at `25 MB` via `validateAudioUpload()`.
5. **Runtime Fault Isolation**:
   - Root React `<ErrorBoundary>` prevents unhandled exceptions from exposing raw stack traces or crashing the interface.
6. **Role-Based Access Control (RBAC)**:
   - Creator Studio & export permissions are separated cleanly via `src/core/auth/permissions.ts`. Before enabling public multi-user accounts, enforce identical checks server-side via JWT claims (Supabase Auth / Clerk) and set `VITE_ALLOW_ROLE_SWITCH=false`.

## Recommended HTTP Response Headers (for Custom Domain / CDN Hosting)

When deploying behind Cloudflare Pages, Vercel, or Nginx, add these response headers:

```text
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), geolocation=(), microphone=(self)
```
