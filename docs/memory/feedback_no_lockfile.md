---
name: no-lockfile-[REDACTED]
description: Never commit package-lock.json or .npmrc - contains [REDACTED] [REDACTED] URLs that break Vercel
type: feedback
originSessionId: bc4e88af-ef15-4b17-ba4d-4b7f84abea5f
---
Never commit package-lock.json or .npmrc to this repo. The lockfile contains resolved URLs pointing to [REDACTED].eng.[REDACTED].com which requires authentication that Vercel doesn't have, causing E401 deploy failures.

**Why:** User's local npm installs go through [REDACTED]'s corporate [REDACTED] proxy (VPN blocks registry.npmjs.org). Every `npm install` bakes [REDACTED] URLs into package-lock.json. This has caused deploy failures 3 times.

**How to apply:** package-lock.json is in .gitignore. Before any commit, verify no file contains "[REDACTED].eng.[REDACTED].com". If installing packages locally, use `--registry=https://[REDACTED].eng.[REDACTED].com/[REDACTED]/api/npm/[REDACTED]-cloud-node/` flag but never persist that in .npmrc.
