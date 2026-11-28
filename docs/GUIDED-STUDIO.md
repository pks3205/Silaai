# Guided blouse studio — 0.4.0 testing

Default home is a simple Hindi guided flow: choose template → name → parts → single-layer layouts → construction checklist. Existing 12-design catalogue, measurement book and manual cutting guide remain at `?view=designs`; their storage key is untouched.

Three ORIGINAL illustrative practice kits: basic round, princess round, square sleeveless. All use a back opening and unlined separate facings. Every part has a role, quantity, grain direction, schematic and join labels. Princess/sleeveless construction branches differ. Kits include neck facings and hook strips, plus arm facings for sleeveless. Body measurements are reference examples, NOT tested sizes. Changing a name or body reference does not draft, resize or validate any fitted pattern. Part boxes can be changed separately using real full-paper measurements including allowances. Such edits clear assembly progress.

Two existing deterministic no-rotation shelf packers calculate full unfolded single-layer box placements. Labels, copy numbers, dimensions and placement coordinates are listed; SVG export preserves sample warnings. Do not cut box edges. No curve nesting, fold-layout, lining, shrinkage or print matching calculation; no optimality guarantee.

Projects use versioned separate local storage / Capacitor Preferences, including names, dimensions, notes and assembly progress. Writes are serialized, failures visible, unreadable records block overwrite. JSON export is a backup record (no restore/import UI). Not encrypted or cloud synchronized. Physical installation, native sharing, fabric fit and physical print calibration have not been tested.

## Research and provenance
Documentation reviewed, not competing apps installed or fit-certified:
- https://freesewing.org/docs/about/site/draft — progressive controls; separate measurements, pattern and print layout; rectangle margin layout. Documentation flags editor changes.
- https://wiki.seamly.io/wiki/UserManual:Detail — piece labels, grainlines, notches, explicit seam allowance (wiki marked inactive).
- https://blog.cashmerette.com/2021/02/upton-sewalong-assemble-the-princess-seamed-bodice.html — align princess panel notches, stitch then press. Its own allowance is not universal.
- https://www.seamwork.com/sewing-tutorials/how-to-sew-a-lining-using-the-burrito-method — separate sleeveless lining method studied, deliberately NOT substituted for these unlined/facing kits.

All template measurements and diagrams here are original illustrative examples, not copied fitted patterns or tailor-approved sizes. Actual paper pattern dictates seam allowances, dart lines, curves and mirrored pieces. Instructions require fitting/toile checks.

## Verification
- 49 Node tests passing (42 previous + 7 template/project/construction tests).
- `npm run build`, `npm run android:sync`, production dependency audit: pass, audit zero vulnerabilities.
- `node tests/browser/studio.mjs`: all three templates, every part, every sewing step, both layouts, SVG downloads, name/progress reload, 360/393/768/1440 no horizontal overflow, no page errors.
- Existing catalogue/cutting browser smoke also passes at four widths with `?view=designs`.
- Android versionCode 4 / versionName 0.4.0-guided-blouse-testing; CI assembly pending at source commit time. User workflow untouched.
