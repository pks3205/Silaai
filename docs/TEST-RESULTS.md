# Test results — Hindi blouse revision, 2026-11-27

- `npm test`: **35 passed, 0 failed**. Six new blouse-domain tests cover all 12 catalogue records, Hindi filters, conversion, missing/invalid measurements and instructions. The previous 29 formula/API tests remain passing for preserved legacy code.
- `npm run build`: **passed**. Active initial JS approximately 208 kB / 64 kB gzip. Devanagari fonts bundled locally; old dashboard/PDF drafting engine are not imported by the current app entry.
- `npm run test:browser`: **passed** the Hindi blouse workflow: 12 designs, search, front/back view, color/sleeve changes, SVG download, named design save and reload, confirmed 36-inch bust / 30-inch waist -> 91.44 / 76.2 cm, no invented missing fields, measurement reload persistence, cancel/confirm deletion, four viewport widths, no uncaught page errors in the final run.
- `npx cap sync android`: **passed**; web assets and native plugins synchronized.

Not verified: installation on a physical Android device, native share UI, a newly compiled APK for this revision, full accessibility, actual garment fit or print scaling. Design sketches are not cutting patterns and no physical accuracy certification is claimed.
