# सिलाईगुरु · सिर्फ़ ब्लाउज़ के लिए

The current app is a **simple Hindi blouse design selector**, per the revised product direction. No skirt, other garment, AI-chat, business dashboard or automatic drafting screen is exposed in the active app.

## Current features

- 12 original schematic blouse designs: round, boat, square, V-neck, princess, sweetheart, keyhole back, dori back, stand collar, sleeveless, puff sleeve and festive border.
- Hindi search and category filters; favorites.
- Front/back sketches, preset/custom color selection, four sleeve choices.
- Named saved designs with notes, editing, deletion confirmation and persistence across reloads.
- Blouse measurement book with Hindi field instructions, explicit review confirmation and inch-to-cm conversion. Missing values remain missing.
- SVG sketch download/share and JSON backup export.
- Beginner guidance and clear limitations: these illustrations are **not cutting patterns**. No automatic blouse block or fit certification is offered.
- Bundled Devanagari fonts; phone-friendly layout and mobile navigation.

## Run

Requires Node 22 and npm:

```sh
npm ci
npm run dev
```

Open port 5173. **No login, API server, AI credentials or hosted backend are needed for the current blouse app.**

Browser records use localStorage. Android records use Capacitor Preferences under a new blouse-specific key. They are local device/browser records, not an authenticated cloud account or encrypted vault. Clearing app/browser data or uninstalling can remove them; export important records. Old workspace storage is left untouched, not imported automatically.

## Test and build

```sh
npm test                   # 42 unit/API test cases including cutting layout checks
npm run build              # TypeScript and production Vite build
npm run test:browser       # run while Vite is serving port 5173
npm run android:sync       # build and sync the new blouse UI to Capacitor
npm run android:apk        # needs JDK 21 and Android SDK 35
```

Browser smoke tests cover Hindi search, design customization, front/back views, SVG download, save/reload, measurement conversion/persistence, deletion confirmation, four viewport sizes and page exceptions. Native Android file sharing and real-device installation still need device testing.

## Android

The existing Android project now packages the Hindi blouse app with version code **3** and version name `0.3.0-blouse-cutting-testing`. Keep package ID `com.silaiguru.app` to maintain app identity. An APK only exists after the GitHub Actions build succeeds. The source update does not itself mean an APK has been compiled or installed.

The user-managed `.github/workflows/android-apk.yml` builds a debug APK and uploads an Actions artifact. Fresh CI runners can create different debug signing keys, so installing over an older testing APK may fail; export data before uninstalling. The artifact may retain the generic filename `SilaiGuru-AI-testing.apk`, but contains the blouse-only app from the build commit.

SVG/JSON exports use the Android share sheet, or normal downloads in a browser. Printing a sketch does not make it a full-size sewing pattern.

## Source layout

- `src/main.tsx`: boots only the blouse app.
- `src/blouse/BlouseApp.tsx`: simple Hindi design/measurement workspace.
- `src/blouse/catalog.js`: original blouse catalogue and measurement validation.
- `src/blouse/BlouseSketch.tsx`: original vector front/back schematic renderer.
- `src/blouse/storage.ts`: separate local persistence for the revised app.
- `src/blouse/blouse.css`: responsive Hindi design system and bundled font imports.
- `src/fileExport.ts`: browser download/native-share adapter.

The previous larger workspace remains in `src/LegacyWorkspace.tsx` as a **retired reference**, not imported by the current entry point and not included in the active app bundle. Older backend, formulas and their tests are preserved to avoid destroying working source. Their historical documentation is in `docs/LEGACY-README.md` and `docs/LEGACY-STATUS.md`; it does not describe the active UI.

## Cutting and layout guide

Every design now has **कटिंग समझें**: front/back/sleeve teaching diagrams, two actual single-layer paper-pattern placement methods, configurable pieces, grain arrows, available-fabric shortfall warnings, SVG export and a Hindi preparation checklist. Fill real, verified full paper-pattern dimensions including allowances—not body circumferences. No automatic fitted blouse drafting is claimed. See [cutting limits and algorithms](docs/CUTTING.md).

## Current Android download — with cutting guide

The blouse-only debug APK build succeeded in [run 46111837001](https://github.com/pks3205/Silaai/actions/runs/46111837001). Download the [APK artifact ZIP](https://github.com/pks3205/Silaai/actions/runs/46111837001/artifacts/15250036401) while signed in to GitHub, extract it, then install `SilaiGuru-AI-testing.apk`. The artifact has 30-day retention. Assembly and signature checks passed; physical-device testing remains pending.

## New: आसान guided blouse studio (0.4.0 testing)
The default Hindi home now starts with three original **illustrative practice templates**. Name/save a blouse, inspect every part, compare two single-layer box layouts, and follow persistent assembly checklists. These are **not fitted/validated cutting patterns**. Existing designs and measurement book are preserved under “बाकी 12 ब्लाउज़ डिज़ाइन”. See [guided studio documentation and sources](docs/GUIDED-STUDIO.md). Run `node tests/browser/studio.mjs` in addition to the previous browser suite.
