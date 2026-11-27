# Implementation plan and execution record

## Architecture

- React + TypeScript + Vite; plain semantic CSS design tokens (no Tailwind dependency required).
- `src/main.tsx`: workspace/navigation, record screens and account forms. Further screen decomposition is still needed as the product grows.
- `src/content.ts`, `GarmentArt.tsx`: original garment references, lessons and illustrations.
- `src/engine.js`: pure deterministic calculations, alteration checks, text measurement parsing and shelf layout.
- `src/patternExport.ts`: SVG and PDF physical-unit rendering. PDF dependency lazy-loaded.
- `src/FitTools.tsx`: fabric and alteration workspace.
- `server/index.js`: API, SQLite persistence, cookie auth and provider call.
- `server/validation.js`: boundary validation separated from UI.
- `tests`: formula, API-isolation and browser checks.

## Phase 1 — implemented subset

Empty-repository setup; responsive design system/navigation; accounts; SQLite ownership index and foreign keys; dashboard; measurement manual/text import and review; save/edit/duplicate/delete. Full Hindi localization, comparison history, password recovery and active PostgreSQL adapter remain pending.

## Phase 2 — implemented subset

Five garment references, twenty calculators, deterministic circle-skirt panels, preview/grid/zoom, SVG and A4 export. Full garment catalogue, back illustrations and other garment formulas remain pending. Formula and unit tests passed. Physical printing is unverified.

## Phase 3 — implemented subset

Conservative shelf layout, panel consumption estimates, eight-step construction checklist, projects/notes/completion persistence, archive/duplicate/delete. Interactive manual layout repositioning, pattern-library retrieval UI, downloaded guides and robust offline sync remain pending.

## Phase 4 — provider-dependent subset

Server-only configurable chat-completion adapter; context passed from current conversation; timeout and offline/setup errors. Image OCR, multimodal understanding, fabric recognition, speech and design generation are not implemented. The app does not imply otherwise.

## Phase 5 — implemented subset

Seam-capacity alteration tool; seven fabric references; customer/order CRUD subset; balances, status changes, invoices; three lessons and completion writes. Employee/payment ledgers, expenses/profit, advanced alterations and full courses remain pending.

## Phase 6 — baseline only

Input schemas, rate limiting, security headers, private cookie sessions, ownership tests, export/deletion, unit/API tests, desktop/mobile browser smoke checks, production build and deployment documentation. No admin panel, subscriptions, cloud deployment, penetration test or physical fit/print certification.

## Next engineering milestones

1. Move remaining record screens into route modules and create a service/repository layer with migrations.
2. Normalize PostgreSQL schema for measurements/history, customers/orders/items/payments, project steps and pattern versions; add concurrency/version conflict handling.
3. Have a qualified pattern cutter validate and sew the skirt draft, waistband/closure method and every print assembly.
4. Add OCR with source-coordinate provenance, uncertain-field review, unit ambiguities and background PDF processing.
5. Add garment-specific, reference-tested blocks one at a time; never extrapolate circle-skirt geometry into other garments.
6. Add verified content localization, assistive technology tests and camera/voice support.
7. Add image/design providers with consent, private object storage, signed URLs, retention policies and malware scanning.
8. Add admin authorization, billing and audited financial records only after core security and operational review.
