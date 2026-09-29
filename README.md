# Creamπ

An intimate, moody video platform frontend with long-form watching, a vertical Shorts feed, creator profiles, and session-only saves, follows, comments, and local video previews.

The hero uses the owner-supplied artwork and a subtle grain overlay. The palette combines black, plum, mulberry, dark merlot, dusty pink, and purple gray.

## Development

Use Node.js 22.13+ and the exact pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Inside Sites, use its managed installation and preview workflow instead. Keep the native Sites `origin` remote and `.openai/hosting.json` intact. The native source repository is separate from GitHub.

## Verification

```sh
pnpm test:security
pnpm check:source
pnpm exec tsc --noEmit
pnpm build
node scripts/check-built-security.mjs
pnpm audit --audit-level=high
```

The GitHub workflow runs these checks on pushes, pull requests, and weekly. It has read-only repository permissions and no deployment secrets. Dependabot proposes dependency updates; review and test each change before deploying.

## Current boundaries

This is a private frontend preview. Example creators and counts are demonstration content. Local video files never leave the browser; session activity disappears on refresh. Authentication for site access is provided by Sites. Application accounts, backend publishing, transcoding, moderation, and persistent storage are not implemented.

Read [SECURITY.md](SECURITY.md) for implemented safeguards and the requirements for a public backend. Do not commit credentials, `.env` files, runtime state, or generated build output.

## Publication and GitHub

Deploy with the Sites workflow: validate, commit and push to the native source repository, package that exact commit, and publish privately. GitHub Actions validates source; it does not deploy to Sites. A separate GitHub mirror and ongoing sync must be connected before they can operate. Never overwrite unrelated GitHub edits or force-push to resolve divergence.
