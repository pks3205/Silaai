# Pattern methods and physical output

## Supported: circle-skirt-1.0

All numerical inputs and internal geometry are **centimetres**.

Inputs: waist circumference W, finished waist-to-hem length L, total waist ease E, seam allowance S, hem allowance H.

- Waist stitching radius: `r = (W + E) / (2π)`.
- Hem stitching radius: `R = r + L`.
- Waist cutting radius: `ri = r − S`.
- Hem cutting radius: `Ro = R + H`.
- Four quarter-annulus panels form a full-circle skirt. No folds are used.
- Each straight cut edge is offset S outward from the panel's radial stitching axis. In export coordinates the circle centre is `(S,S)` and straight cut edges lie at `x=0` and `y=0`.
- Circle/edge intersections use `S + sqrt(radius² − S²)`. Cutting arcs extend by `asin(S/radius)` beyond each 90-degree quadrant to meet the offset cut edges. This matters: simply drawing a quarter-annulus would omit side-seam allowances.
- Stitching arcs meet the radial stitching axes, so four waist arcs total W+E, before choosing and fitting a closure.

Supported ranges: waist 30–200 cm, length 10–150 cm, ease 0–20 cm, seam 0–5 cm, hem 0–10 cm. Additionally `2S < r` is required for sensible allowance intersections.

The draft does **not** generate a waistband, closure extension, fitted lining or pocket. Fabric requirement excludes those components. The closure seam must be left open and fitted using an appropriate separate construction method. A toile and experienced review are required before valuable fabric is cut.

## Layout

Conservative bounding square side = `Ro + S`. Panels per row = `floor(fabricWidth / side)`. Rows = `ceil(4 / panelsPerRow)`. Length = `rows × side`. No rotation or interlocking. Utilization uses full-annulus area divided by the shelf rectangle and is **approximate**, since the side allowances add area. It is not an optimized nesting claim.

## Export

- SVG uses mm width/height and a cm-coordinate viewBox. One cm coordinate maps to ten mm.
- PDF uses vector segments in explicit millimetres on A4 (210×297 mm).
- Cover contains a 100×100 mm calibration square. The physical printer output has **not** been measured.
- Tiles use a 190×267 mm printable frame, row/column identifiers, corner alignment crosses and assembly notes. Print at actual size, trim to frame, and butt adjacent frames without scaling.
- Solid lines: cut boundary. Dashed lines: waist/hem arcs and straight side stitching axes. SVG includes grain direction. PDF includes grain-direction instructions in its footer; it does not yet place a grain arrow in every tiled panel.
- Curve output uses fine deterministic polyline segments; numerical precision is not a garment-fit certification.

## Validation

Formula tests verify finished waist circumference, finished radial length, allowances, invalid ranges, conversion and shelf fit. They do not certify a sewn garment or printer. Have a pattern specialist sew a toile; print and measure both calibration sides with a real ruler. Document that manual acceptance before claiming production drafting accuracy.

## Other calculations

The twenty calculator definitions in `src/engine.js` include their own formula explanation. Armhole and dart tools compare supplied measurements; they do not invent fitted block geometry. Binding ratios are user-selected and must be swatch-tested. Sleeve/trouser length tools only add allowances to measured finished lengths.
