# Security Summary

## Scope Reviewed
- Express server entry point, API routes, proxy trust handling, rate limiting, CORS/Origin validation, body size parsing, HTTP response headers, and static asset serving (`server.ts`).
- Client-side sanitization, Firestore security rules & query bounds, admin authentication boundaries, and build/environment configuration (`src/App.tsx`, `src/routes/AdminRoutes.tsx`, `src/services/cmsService.ts`, `firestore.rules`, `package.json`).
- Automated runtime monitoring and dependency vulnerability audit (`scripts/monitor.mjs`, `.github/workflows/daily-health-monitor.yml`, `bun audit`).

## Findings & Remediations Implemented
1. **Trusted Proxy & Rate-Limit Hardening (`server.ts`)**:
   - Enabled `app.set('trust proxy', 1)` and replaced raw `X-Forwarded-For` header string splitting with `req.ip` so clients behind Render's reverse proxy cannot spoof arbitrary forwarding headers to bypass rate limits.
   - Extended sliding-window IP rate limiting (`60` requests per 5 minutes) to `/api/media/upload`, `/api/media/file`, `/api/admin/leads`, `/api/admin/leads/:id`, and `/api/health`, supplementing the existing `/api/leads` limiter (`25` requests per 15 minutes).
2. **Same-Origin Request Guard & Route-Scoped Body Limits (`server.ts`)**:
   - Enforced `Origin` validation on mutating `/api/*` requests (`POST`, `PUT`, `PATCH`, `DELETE`), rejecting cross-site browser submissions with `403`.
   - Tightened global JSON body parsing to `100kb` while scoping the `2mb` JSON parser exclusively to `POST /api/media/upload`, and enforced plain-object body validation (`Array` or primitive JSON payloads return `400`).
3. **Production Security Headers & Crawl Controls (`server.ts`)**:
   - Added production `Content-Security-Policy` headers tailored for Vite assets, Google Fonts, Firebase Auth/Firestore endpoints, and AI Studio / same-origin embedding (`frame-ancestors 'self' https://aistudio.google.com https://*.googleusercontent.com`), plus `Cross-Origin-Opener-Policy: same-origin-allow-popups` and conditional `upgrade-insecure-requests` on HTTPS requests.
   - Added `X-Robots-Tag: noindex, nofollow` across `/api/*` and `/admin*` routes.
4. **Database Query Bounds & Client Isolation (`src/services/cmsService.ts`, `src/routes/AdminRoutes.tsx`)**:
   - Bounded Firestore public and admin queries with explicit `limit(...)` constraints to prevent unbounded collection reads and quota exhaustion.
   - Scoped `FirebaseProvider` exclusively inside `/admin/*` so public landing page visitors do not initialize Firebase Auth or workspace bootstrap checks.
5. **Known Transitive Advisories & Operational Recommendation**:
   - `bun audit` identified 5 transitive advisories (3 high, 2 low) inside upstream `firebase` sub-packages (`@grpc/grpc-js` and `websocket-driver` in compat sub-modules) and dev linting dependencies (`minimatch`), none directly invoked by application code.
   - Fallback Supabase public anon URL/key remain in `server.ts` solely to preserve lead capture when Render environment variables are not yet populated; configure `SUPABASE_API_URL`, `SUPABASE_API_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in Render Environment settings.

---

## PoC Verification

All checks below were executed directly against the compiled production server (`NODE_ENV=production PORT=3098 node server.ts`) after final edits:

1. **Path Traversal Protection (`/uploads` & `/assets`)**:
   - Request: `GET /uploads/..%2F..%2Fpackage.json` -> `HTTP 404`
   - Request: `GET /assets/..%2F..%2Fpackage.json` -> `HTTP 404`
2. **Oversized JSON Payload Rejection on Public Lead Route**:
   - Request: `POST /api/leads` with 120 KB JSON body -> `HTTP 413` (`Request payload is too large.`)
3. **Malformed & Non-Object JSON Handling**:
   - Request: `POST /api/leads` with `{bad-json` -> `HTTP 400`
   - Request: `POST /api/leads` with `[]` -> `HTTP 400`
4. **Cross-Origin Mutation Blocking**:
   - Request: `POST /api/leads` with `Origin: https://evil.example` -> `HTTP 403` (`Forbidden cross-origin request.`)
5. **Protected Admin & Media Endpoints Without Credentials**:
   - Request: `GET /api/admin/leads` (no Authorization header) -> `HTTP 401` + `X-Robots-Tag: noindex, nofollow`
   - Request: `POST /api/media/upload` (no Authorization header) -> `HTTP 401`
6. **Production Security Headers & Cache Policy**:
   - `GET /` verified `200 OK`, `Cache-Control: no-cache, no-store, must-revalidate`, `Content-Security-Policy`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
   - Hashed asset chunk `GET /assets/index-*.js` verified `200 OK` with `Cache-Control: public, max-age=31536000, immutable`.
7. **Live Deep Dependency Health Check**:
   - `GET /api/health?deep=1` verified `200 OK` (`{"status":"ok","checks":{"firestore":"ok","supabase":"ok"}}`, `latencyMs: 557`).
