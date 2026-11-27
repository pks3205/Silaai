# Test results — 2026-11-27

- `npm test`: **29 passed, 0 failed**. Includes 20 known calculator reference cases plus conversion, parsing, pattern dimensions, invalid-input, layout, alteration and API workflow coverage.
- API workflow checks include password login, required measurement confirmation, per-user read isolation, cross-account upsert/deletion denial, persisted project progress, server-recomputed patterns, missing AI configuration, export, order/customer ownership, invalid advance rejection, status update and account/session deletion.
- `npm run build`: **passed** TypeScript and Vite production bundling. PDF engine dynamically imported; initial JS bundle approximately 231 kB / 74 kB gzipped.
- `node tests/browser/smoke.mjs`: **passed** dashboard, draft generation, tiled PDF download, layout, measurement text parsing and review, registration, private saving and home overflow at 360/393/768/1440 px. No uncaught page exceptions during this journey.
- `npm audit`: **0 known vulnerabilities** at execution time.

These automated checks do **not** verify physical printed dimensions, a garment sewn from the pattern, live external AI responses, production load/security, all screen interactions or Android packaging. PDF download success is not a print-scale certification. A real ruler check and qualified pattern/fit review remain release gates.
