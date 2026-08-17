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
- [ ] Full deterministic outfit/planner flow — **the authorized additional LEAF run stopped on a test-only exact-total assertion because 11 garments were present instead of exactly 10. The assertion now checks for all 7 imported garments and compilation passed, but the instruction required stopping rather than running LEAF a third time.**
- [ ] Physical Specs verification — **not performed.**

## Repository/privacy readiness

- [x] `.gitignore` excludes Lens Studio caches, workspace state, editor/assistant local config, lock files, and `.pem` credentials.
- [x] Local `spk_debug_key.pem` is excluded by `*.pem` and must never be committed.
- [x] Local repository initialized on `main`; staged files were reviewed before commit and protected/generated paths were not included.
- [ ] Re-authenticate GitHub CLI, confirm the exact destination, and publish without overwriting an existing repository.
- [ ] Confirm the repository is public only when intentionally publishing it.

## Remaining manual actions

1. In Lens Studio, run `closette-outfit-planner` once after the exact-total assertion correction and confirm the complete save/Tuesday/open/update/move/clear/delete/persistence sequence.
2. Test live ASR, capture/Gemini recognition, closet-zone highlighting, hand interaction, persistence across relaunch, and presentation quality on physical Specs.
3. Record the genuine 60–90 second demo using `Submission/DEMO_VIDEO_SCRIPT.md` and upload it to the chosen sharing service.
4. Add the real demo video share URL to this checklist and the README.
5. Re-authenticate GitHub CLI, create/push the authorized public repository, and add the real public repository URL here.
