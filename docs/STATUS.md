## Latest: guided studio 0.4.0 (2026-11-27)

Default is now the simplified Hindi template → name → every part → layout → sewing flow. Three original illustrative practice kits, persisted projects/progress and backups; previous catalogue and measurement book retained at `?view=designs`. **Not fitted or tailor-validated patterns.**

49 Node tests pass; production build, Capacitor sync, dependency audit (0 vulnerabilities), previous browser regression and new all-template studio browser journey pass at 360/393/768/1440 widths. No physical-device/fit/native-share validation. See [full scope, sources and limitations](GUIDED-STUDIO.md).

Android code4 / `0.4.0-guided-blouse-testing`: [CI run 46115995602](https://github.com/pks3205/Silaai/actions/runs/46115995602) succeeded for source `7476889`, including assembly and signature verification. [Download artifact 15250844997](https://github.com/pks3205/Silaai/actions/runs/46115995602/artifacts/15250844997), ZIP 4,387,774 bytes. GitHub login/extraction required. Physical installation not tested.

---

## Historical release notes (older counts below)

# Current feature status — Hindi blouse app

The user explicitly replaced the broad tailoring dashboard with a simple Hindi, blouse-only experience. The old module roadmap is no longer the active UI scope.

## COMPLETE AND TESTED — browser scope

- 12 blouse catalogue records, unique IDs and Hindi instructions.
- Hindi catalogue search, front/back sketch switching, color/sleeve controls.
- Saving customized designs and viewing them after browser reload.
- SVG sketch download.
- Measurement entry with required user confirmation, no invented missing values, inch-to-cm conversion, reload persistence and deletion confirmation.
- No horizontal page/dialog overflow at 360, 393, 768 and 1440 px in the smoke journey.
- No uncaught browser page exceptions during the final smoke run.
- TypeScript and production build.
- 42 passing unit/API test cases (six blouse-domain, seven cutting-layout tests and 29 preserved legacy tests).

- Cutting guide: separate schematic piece views; blank-until-entered paper dimensions; actual width-first/length-first shelf calculations; explicit confirmation; short-fabric warnings; SVG export; invalidation on edit; oversized-pattern rejection; cutting-dialog overflow checks at four widths.

## IMPLEMENTED BUT NOT FULLY TESTED

- Favorites and favorite filtering, custom color picker, saved-design editing/deletion, JSON export, empty/error states and keyboard focus handling.
- Native Capacitor Preferences storage, native share adapter and Android safe-area configuration.
- Responsive states and assistive technology support outside the tested browser journey.

## PENDING / NOT OFFERED

- Actual blouse cutting blocks/patterns, automated fitting, OCR, AI design generation, sewing videos, cloud sync and login. These are intentionally not shown as functional services.
- Native-device installation/share-sheet testing, full accessibility audit and physical fit review.
- Backup import/restore UI; exported JSON can be retained as an external record.

## Android build status

Version code **3**, `0.3.0-blouse-cutting-testing`, successfully built in GitHub Actions [run 46111837001](https://github.com/pks3205/Silaai/actions/runs/46111837001) from commit `68a5263`. Assembly, signature verification and artifact upload passed. [APK artifact ZIP](https://github.com/pks3205/Silaai/actions/runs/46111837001/artifacts/15250036401), artifact ID `15250036401`, reported ZIP size 4,358,633 bytes. Real Android installation and native interactions remain untested. The previous version-code-2 APK does not contain the cutting guide.

## Data

New blouse records use their own versioned key. Previously saved broader-workspace records are not deleted or silently migrated. Current browser/Android storage is device-local and not an encrypted private customer database. Do not claim cloud authentication or secured-at-rest storage for this version.
