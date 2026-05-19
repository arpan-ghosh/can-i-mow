---
name: no-lockfile
description: Never commit package-lock.json or .npmrc - contains corporate registry URLs that break Vercel
type: feedback
originSessionId: bc4e88af-ef15-4b17-ba4d-4b7f84abea5f
---
Never commit package-lock.json or .npmrc to this repo. The lockfile can contain resolved URLs pointing to corporate npm proxies which require authentication that Vercel doesn't have, causing E401 deploy failures.

**Why:** Local npm installs may go through a corporate npm proxy. Every `npm install` can bake those URLs into package-lock.json. This has caused deploy failures in the past.

**How to apply:** package-lock.json is in .gitignore. Before any commit, verify no file contains corporate registry URLs. Install packages from a personal connection or hotspot if needed, but never persist registry config in .npmrc.
