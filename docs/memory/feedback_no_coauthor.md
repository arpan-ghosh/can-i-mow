---
name: no-coauthor-commits
description: Never add Co-Authored-By to commits in this project - user wants sole authorship
type: feedback
originSessionId: bc4e88af-ef15-4b17-ba4d-4b7f84abea5f
---
Do not add Co-Authored-By lines to git commits. Only use the user's name and email.

**Why:** User explicitly requested sole authorship on all commits. Git config: Arpan Ghosh <arpanghosh95@gmail.com>.

**How to apply:** Every git commit in this project must omit the Co-Authored-By trailer entirely.
