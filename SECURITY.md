# Creamπ security boundaries

Creamπ is currently a **private frontend preview**, not a production user-content service. The Sites audience remains owner-only. There is no application account database, public upload API, persistent comment storage, or payment processing. Local video files stay in the browser; session content disappears on refresh.

## Implemented controls

- Per-response script nonces and a Content Security Policy restricting script execution, resource origins, forms, plugins, and framing. The trusted ChatGPT parent and same-origin frames are permitted. Inline styles remain permitted for the current React component styles. Development alone permits Vite's eval and WebSocket support.
- Private, non-cacheable HTML; MIME sniffing prevention, referrer restrictions, and disabled unused device permissions. Static media can retain normal asset caching.
- Safely parsed hash routes and application-level text length limits. User text renders as escaped React text, never raw HTML.
- Local MP4/WebM previews check extension, MIME type, container signature, file size, duration, and session quotas. Replaced/discarded object URLs are released. These checks improve local preview handling; they do not establish server trust or certify a file as malware-free.
- Locked dependencies, regression tests, a lightweight accidental-credential check, pinned GitHub Actions with read-only permissions, and Dependabot configuration. GitHub jobs only become active after this source is pushed to an accessible GitHub repository. Audit and Dependabot results still need review; updates are not automatically merged or deployed.

## Required before public content and accounts

Use server-side session validation and authorization on every protected request, ownership checks, secure HttpOnly cookies, CSRF protection for cookie-authenticated writes, and session revocation. Enforce server-side schema validation, per-user/IP rate limits, storage quotas, and abuse controls.

Uploads need expiring upload grants, a quarantine bucket, actual media parsing/transcoding and malware checks, a ready/rejected state machine, and authorized delivery URLs for private media. Client checks are never a substitute. Content reporting, moderation, deletion, audit logs without secrets, backup/restore drills, and incident handling must precede a public launch.

## Reporting and maintenance

Audit snapshot, 2026-09-27: **0 critical, 0 high, 3 moderate, 2 low** after targeted patches. Remaining findings involve transitive `esbuild`, `@babel/core`, `fflate`, and `baseline-browser-mapping`. Review their dependency paths before enabling related development-server, archive, or source-processing features; do not treat the high-severity CI threshold as an all-clear. The current app does not expose a public upload or archive-processing API. A later audit can discover new issues.

Report sensitive findings privately to the repository owner; do not publish credentials or exploitable private details in public issues. Keep secrets in the hosting/provider secret manager, never in source, client code, issue bodies, or workflow logs. Review weekly dependency updates and security jobs. Do not enable unattended dependency merges.

Run `pnpm test:security`, `pnpm check:source`, `pnpm exec tsc --noEmit`, and `pnpm build` before releasing. Run `pnpm audit --audit-level=high` when the registry is reachable. A passing pattern scan or audit is not a guarantee of security.
