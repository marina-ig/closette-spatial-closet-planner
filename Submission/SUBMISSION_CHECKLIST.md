# Closette submission checklist

## Links

- [ ] Public repository URL — **not available yet; the local `main` repository is committed, but no remote is configured because GitHub CLI authentication is invalid.**
- [ ] Demo video share URL — **TODO after genuine recording and upload.**

## Submission materials

- [x] CLAD prompt log — `Submission/CLAD_PROMPT_LOG.txt`
- [x] Project description — `Submission/PROJECT_DESCRIPTION.md`
- [x] 60–90 second demo plan — `Submission/DEMO_VIDEO_SCRIPT.md`
- [x] Repository README — `README.md`

## Lens readiness

- [x] Final TypeScript compile status — **PASSED after the targeted outfit-name fix.**
- [x] Seven imported garment texture inputs — **wired and read back with matching non-null asset references.**
- [x] Runtime startup — **11 garments and 3 zones loaded during the additional run; the extra persisted user garment was preserved.**
- [x] Full deterministic outfit/planner flow — **final LEAF Preview run passed the complete save/Tuesday/open/reopen/update/persistence/move/clear/delete/cleanup sequence.**
- [ ] Physical Specs verification — **not performed.**

## Repository/privacy readiness

- [x] `.gitignore` excludes Lens Studio caches, workspace state, editor/assistant local config, lock files, and `.pem` credentials.
- [x] Local `spk_debug_key.pem` is excluded by `*.pem` and must never be committed.
- [x] Local repository initialized on `main`; staged files were reviewed before commit and protected/generated paths were not included.
- [x] GitHub CLI re-authenticated as `marina-ig`.
- [ ] Confirm the exact destination and publish without overwriting an existing repository.
- [ ] Confirm the repository is public only when intentionally publishing it.

## Remaining manual actions

1. Test live ASR, capture/Gemini recognition, closet-zone highlighting, hand interaction, persistence across relaunch, and presentation quality on physical Specs.
2. Record the genuine 60–90 second demo using `Submission/DEMO_VIDEO_SCRIPT.md` and upload it to the chosen sharing service.
3. Add the real demo video share URL to this checklist and the README.
4. Create/push the authorized public repository and add the real public repository URL here.
