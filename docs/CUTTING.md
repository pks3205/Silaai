# Blouse cutting guide and measured placement layouts

## What it does

Every blouse opens **कटिंग समझें** with three Hindi sections:

1. Separate front, back and sleeve identification diagrams; princess variants have separate front centre/side panels. Sleeveless designs omit sleeve rows. Collar designs include a collar-strip row. Suggested counts are editable, not treated as an exact garment BOM.
2. Two deterministic placement layouts using the user's actual, verified **paper-pattern bounding rectangles**, including all existing cutting/closure/seam allowances. User enters usable fabric width, optional available length, per-piece width/length/quantity and gap in cm. Full unfolded templates, on a **single fabric layer** only.
3. Preparation, marking, pair mirroring and cutting safety checklist. Checkmarks are temporary; closing the guide resets them.

The guide does **not** calculate a fitted blouse block or invent dimensions from body measurements. Diagram outlines are generic teaching sketches, not printable templates and not design-specific precision geometry. Use a fitted, qualified-tailor-checked paper pattern and a toile.

## Deterministic packing

`src/blouse/cutting.js` is UI-independent. Both algorithms execute:

- `width-first`: sort full rectangles by descending width, then length.
- `length-first`: sort by descending length, then width.

For each piece copy, use the first existing shelf that fits the current height and remaining width with the configured gap; otherwise append a new shelf below all existing shelves. No rotation, nesting, fold-based multiplication or on-the-fly pattern transformations. The resulting layouts can be identical. Neither is claimed to be optimal.

Bounds and non-overlap are tested. Width/length must be >0 and <=300 cm; usable fabric width 20–300 cm; gap 0–10 cm; integer counts 1–20; up to 20 piece definitions and 80 expanded copies. Oversized rectangles fail rather than being silently rotated. All data changes invalidate generated output and reset confirmation.

Outputs: shelf rectangle length, numbered piece placements, top/left coordinates, grain-direction arrows, optional fabric-shortfall warning and SVG layout export. Physical screen/print scale is not a cutting template.

**Box utilization** is summed bounding-box area / outer fabric rectangle area. It is not actual cloth utilization or a wastage estimate. Actual consumption depends on the true outlines, shrinkage, print/nap, selvedges, defects, matching and separately drafted facings/lining/closure pieces. Include those pieces manually if their real measurements are known.

## Cutting boundaries

- Do not cut the bounding rectangles as garment shapes. Place the real paper template inside its slot and mark the verified outer cutting outline.
- One-layer layouts require each piece copy separately; mirror paper templates for left/right pairs while preserving grain/nap direction.
- Half/on-fold paper must be unfolded into its complete template before entering dimensions. No folded or double-layer layout is calculated by this release.
- Neckline depth, armhole, darts, princess seams and sleeve-cap fit are not derived from the decorative catalogue image.
- Layout inputs are kept while switching guide tabs, but are not stored as saved projects. Export generated SVG for an external record; this is not an importable drafting file.
