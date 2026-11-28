## Latest: guided studio 0.4.0 (2026-11-27)

Default is now the simplified Hindi template → name → every part → layout → sewing flow. Three original illustrative practice kits, persisted projects/progress and backups; previous catalogue and measurement book retained at `?view=designs`. **Not fitted or tailor-validated patterns.**

49 Node tests pass; production build, Capacitor sync, dependency audit (0 vulnerabilities), previous browser regression and new all-template studio browser journey pass at 360/393/768/1440 widths. No physical-device/fit/native-share validation. See [full scope, sources and limitations](GUIDED-STUDIO.md).

Android code4 / `0.4.0-guided-blouse-testing`: [CI run 46115995602](https://github.com/pks3205/Silaai/actions/runs/46115995602) succeeded for source `7476889`, including assembly and signature verification. [Download artifact 15250844997](https://github.com/pks3205/Silaai/actions/runs/46115995602/artifacts/15250844997), ZIP 4,387,774 bytes. GitHub login/extraction required. Physical installation not tested.

---

## Historical release notes (older counts below)

# Test results — Hindi blouse revision, 2026-11-27

- `npm test`: **42 passed, 0 failed**. Six new blouse-domain tests cover all 12 catalogue records, Hindi filters, conversion, missing/invalid measurements and instructions. The previous 29 formula/API tests remain passing for preserved legacy code.
- `npm run build`: **passed**. Active initial JS approximately 208 kB / 64 kB gzip. Devanagari fonts bundled locally; old dashboard/PDF drafting engine are not imported by the current app entry.
- `npm run test:browser`: **passed** the Hindi blouse workflow: 12 designs, search, front/back view, color/sleeve changes, SVG download, named design save and reload, confirmed 36-inch bust / 30-inch waist -> 91.44 / 76.2 cm, no invented missing fields, measurement reload persistence, cancel/confirm deletion, four viewport widths, no uncaught page errors in the final run.
- `npx cap sync android`: **passed**; web assets and native plugins synchronized.

Not verified: installation on a physical Android device, native share UI, full accessibility, actual garment fit or print scaling. Design sketches are not cutting patterns and no physical accuracy certification is claimed.

## Verified Android CI build

GitHub Actions run [46029694987](https://github.com/pks3205/Silaai/actions/runs/46029694987) for commit `1baf22e` succeeded. APK assembly, signature verification and artifact upload passed. Artifact ID `15214505293`, reported size 4,349,339 bytes. This is a debug testing APK, not a Play Store release. Physical-device installation is not verified. The sandbox cannot download the artifact blob due to outbound host restrictions; download it while signed in to GitHub.

## Cutting revision

Seven new deterministic tests cover design-specific blank paper inputs, a known shelf reference, two distinct ordering results, per-piece nonrotation/bounds/nonoverlap, invalid dimensions, oversize rejection and quantity/output limits. The known paper rectangles occupy 91 cm with width-first and 71 cm with length-first at 110 cm usable width and 1 cm gap.

Browser smoke additionally passes piece-diagram switching, confirmation-gated empty inputs, both actual layouts, available-fabric shortfall warnings, five numbered placements, SVG export, checklist interaction, stale-output invalidation, oversize errors and cutting-dialog overflow at 360/393/768/1440 px. This does not verify a fitted blouse block or physical cut/fit accuracy.

## Cutting-guide Android CI result

Run [46111837001](https://github.com/pks3205/Silaai/actions/runs/46111837001) succeeded for source commit `68a5263`: all tests/build steps, APK assembly, apksigner verification and artifact upload passed. Version code 3 artifact [15250036401](https://github.com/pks3205/Silaai/actions/runs/46111837001/artifacts/15250036401) contains the new cutting-guide build. Native interaction and real fit/printing still require physical-device/pattern checks.
