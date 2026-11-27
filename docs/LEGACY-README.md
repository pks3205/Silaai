# SilaiGuru AI

### From Measurement to Masterpiece.

A working early release of a private sewing workspace, built from an empty repository. **This is not the entire production platform in the product brief.** The implemented core is a reviewed measurement → deterministic circle-skirt panel → fabric layout → saved stitching journey. Unsupported garments are never passed off as implemented patterns.

## Run locally

Requires **Node 22.13+** (the runtime uses experimental `node:sqlite`) and npm.

```sh
npm ci
npm run server     # terminal 1, API on 0.0.0.0:3001
npm run dev        # terminal 2, frontend on 0.0.0.0:5173
```

Open port 5173. Vite proxies `/api` to the API; browser code uses same-origin URLs. Create your own account; there are no seeded customers, default passwords or hardcoded credentials. Calculators and drafting can be tried without signing in. Saving requires authentication.

### Try the core workflow

1. Measurement Book → Add measurements. Preview a local reference image/PDF filename, enter values manually or paste `waist: 30 in; length: 60 cm`.
2. Name the profile, inspect all values, explicitly confirm cm units, then save. Text parsing is **not image OCR**.
3. Pattern Studio → select the profile, review waist/length/ease/seam/hem → Calculate.
4. Inspect the SVG; export SVG or tiled A4 PDF. Print at 100% and physically measure the 10 cm square.
5. Plan fabric layout. This is conservative shelf packing, **not optimal nesting**; waistband and closure fabric are excluded.
6. Start a saved project and follow eight construction checkpoints. Complete each step to persist progress and notes.

## Working functionality

- Responsive ivory/burgundy workspace, desktop sidebar, mobile bottom navigation, route search and browser-back hash navigation.
- Email/password accounts, scrypt password hashing, HttpOnly SameSite cookies, ownership-scoped persistent SQLite records, logout, export and account deletion.
- Reviewed cm measurement profiles; inches text import; custom fields; edit, duplicate, JSON export and delete.
- Five garment references; only the full-circle skirt has implemented drafting geometry.
- Deterministic four-quarter-panel skirt geometry, configurable ease/allowances, grid/zoom, versioned saved calculation inputs, physically dimensioned SVG and tiled A4 PDF with calibration page.
- Conservative bounding-square cutting layout and consumption estimate.
- Projects with duplicate/archive/delete and saved stitching-step progress/notes.
- Twenty explicit numerical calculators, seven fabric references, and seam-capacity alteration arithmetic.
- Customers, orders, delivery dates, status changes, advance/balance summaries, downloadable PDF invoice and customer JSON history.
- Three original learning lessons with practice notes and completion persistence.
- Server-only OpenAI-compatible **text** integration with clear unavailable/error states; no simulated AI responses.

## Configuration

Copy `.env.example` to `.env` and fill **only** the optional services you intend to use. Node does not automatically load `.env` with `npm run server`; use:

```sh
node --env-file=.env --experimental-sqlite server/index.js
```

The default SQLite database is `data/silaiguru.db`, ignored by Git. Back up its database/WAL safely using SQLite backup tooling. Do not place customer records in the repository. `prisma/schema.prisma` is an explicit PostgreSQL migration **blueprint**, not an active runtime adapter.

## Tests and build

```sh
npm test                 # 29 formula/API test cases
npm run build            # TypeScript + optimized Vite build
npm audit                # dependency advisory check
node tests/browser/smoke.mjs # requires both dev servers; uses npm-packaged headless Chromium
```

Browser smoke checks cover dashboard rendering; registration; measurement parsing, review and save; circle-skirt drafting; PDF download; layout navigation; horizontal overflow at 360/393/768/1440 px; and uncaught page exceptions. The browser script writes screenshots to the OS temp directory and deletes its test account on success. API tests use a temporary isolated database.

**Not verified:** actual physical printer scaling, sewn garment fit, Android packaging, live AI-provider output, accessibility compliance, load testing or production penetration testing. Print calibration must be checked with a real ruler; automation cannot replace this.

## Production deployment

```sh
npm ci
npm run build
NODE_ENV=production node --env-file=.env --experimental-sqlite server/index.js
```

The API serves `dist` and `/api` on one port. Terminate **HTTPS** at a trusted reverse proxy (Secure cookies are enabled in production). Mount persistent private storage for `data/`, restrict database access to the service user, set process memory limits and backups, and configure your own service supervisor. Do not expose the Vite development server as a production service. SQLite is appropriate for this single-process release, not multi-region scaling. Complete the PostgreSQL adapter, migrations, audit logging, email verification, recovery, operational monitoring and security review before commercial launch.

AI calls require provider internet access. The current Arena environment restricts outbound hosts, so live provider responses cannot be verified here even if credentials are supplied.

## Android / offline strategy

A web manifest is supplied, but there is **no service worker** or claim of offline authentication/sync. Downloaded SVG/PDF files can be used offline. For an Android wrapper, finish secure native auth/navigation and install Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`) in an Android SDK environment; run `npx cap init`, set `webDir` to `dist`, `npx cap add android`, build and `npx cap sync android`, then test and sign with Android Studio. The Android package is **not built or tested** in this repository. A packaged client needs an HTTPS API origin strategy; the current browser app is deliberately same-origin.

## Documentation

- [Implementation plan](docs/PLAN.md)
- [Feature status and limitations](docs/STATUS.md)
- [API and security notes](docs/API.md)
- [Drafting formulas and printing](docs/PATTERNS.md)
- [AI integration](docs/AI.md)

All illustrations and lesson text in this repository are original. No fake videos, customer records, generated sewing patterns or subscription payment actions are shown.
