/** All internal dimensions are centimetres. Geometry is independent of AI. */
export const cm = (value, unit = "cm") =>
  unit === "in" ? value * 2.54 : value;
export function circleSkirt({ waist, length, ease = 2, seam = 1, hem = 2 }) {
  for (const [key, value] of Object.entries({ waist, length, ease, seam, hem }))
    if (!Number.isFinite(value) || value < 0)
      throw new Error(`${key} must be a non-negative number`);
  if (
    waist < 30 ||
    waist > 200 ||
    length < 10 ||
    length > 150 ||
    ease > 20 ||
    seam > 5 ||
    hem > 10
  )
    throw new Error(
      "Dimensions outside supported drafting range. Waist 30–200 cm, length 10–150 cm.",
    );
  const radius = (waist + ease) / (2 * Math.PI),
    outer = radius + length;
  if (2 * seam >= radius)
    throw new Error("Seam allowance is too large for waist radius");
  return {
    version: "circle-skirt-1.0",
    inputs: { waist, length, ease, seam, hem },
    radius,
    outer,
    cutInner: radius - seam,
    cutOuter: outer + hem,
    panelWidth: outer + hem + seam,
    waistFinished: waist + ease,
  };
}
export function layout(pattern, width) {
  if (!Number.isFinite(width) || width < 30 || width > 300)
    throw new Error("Fabric width must be 30–300 cm");
  const side = pattern.panelWidth;
  const across = Math.floor(width / side);
  if (!across) return { fits: false, length: 0, utilization: 0 };
  const rows = Math.ceil(4 / across),
    length = rows * side;
  const area = Math.PI * (pattern.cutOuter ** 2 - pattern.cutInner ** 2);
  return {
    fits: true,
    length,
    utilization: Math.min(100, (area / (width * length)) * 100),
    across,
    rows,
    side,
  };
}
export const calculators = {
  "Circle skirt": {
    fields: ["Waist (cm)", "Length (cm)"],
    defaults: [76, 60],
    formula: "Waist radius = waist ÷ (2π). No ease or allowances included.",
    run: ([w, l]) =>
      `Waist radius ${(w / (2 * Math.PI)).toFixed(2)} cm · hem radius ${(w / (2 * Math.PI) + l).toFixed(2)} cm`,
  },
  "Fabric cost": {
    fields: ["Length (m)", "Price per metre (₹)"],
    defaults: [2.5, 350],
    formula: "Cost = length × price per metre.",
    run: ([l, p]) => `₹${(l * p).toFixed(2)}`,
  },
  Shrinkage: {
    fields: ["Required finished length (cm)", "Shrinkage (%)"],
    defaults: [100, 5],
    formula: "Purchase length = finished length ÷ (1 − shrinkage / 100).",
    run: ([l, s]) => {
      if (s >= 100) throw Error("Shrinkage must be below 100%");
      return `${(l / (1 - s / 100)).toFixed(2)} cm before washing`;
    },
  },
  "Seam allowance": {
    fields: ["Stitch-line dimension (cm)", "Allowance each side (cm)"],
    defaults: [40, 1],
    formula: "Cut dimension = stitch-line dimension + 2 × seam allowance.",
    run: ([l, s]) => `${(l + 2 * s).toFixed(2)} cm`,
  },
  "Hem allowance": {
    fields: ["Finished length (cm)", "First turn (cm)", "Second turn (cm)"],
    defaults: [60, 1, 2],
    formula: "Cut length = finished length + both hem turns.",
    run: ([l, a, b]) => `${(l + a + b).toFixed(2)} cm`,
  },
  Elastic: {
    fields: ["Body circumference (cm)", "Negative ease (%)", "Overlap (cm)"],
    defaults: [76, 10, 2],
    formula:
      "Cut elastic = circumference × (1 − negative ease / 100) + overlap. Test elastic recovery.",
    run: ([w, e, o]) => {
      if (e >= 100) throw Error("Ease must be below 100%");
      return `${(w * (1 - e / 100) + o).toFixed(2)} cm · test fit before joining`;
    },
  },
  Pleats: {
    fields: [
      "Finished width (cm)",
      "Number of knife pleats",
      "Pleat depth (cm)",
    ],
    defaults: [60, 6, 2],
    formula:
      "Cut width = finished width + 2 × number × depth. Allowances excluded.",
    run: ([w, n, d]) => {
      if (!Number.isInteger(n)) throw Error("Pleat count must be an integer");
      return `${(w + 2 * n * d).toFixed(2)} cm`;
    },
  },
  "Button spacing": {
    fields: ["First-to-last button distance (cm)", "Button count"],
    defaults: [40, 6],
    formula: "Spacing = distance ÷ (count − 1).",
    run: ([d, n]) => {
      if (n < 2 || !Number.isInteger(n))
        throw Error("At least two whole buttons required");
      return `${(d / (n - 1)).toFixed(2)} cm between centres`;
    },
  },
  Waistband: {
    fields: ["Waist (cm)", "Ease (cm)", "Overlap (cm)", "Seam each end (cm)"],
    defaults: [76, 2, 3, 1],
    formula: "Cut length = waist + ease + closure overlap + 2 × seam.",
    run: ([w, e, o, s]) => `${(w + e + o + 2 * s).toFixed(2)} cm`,
  },
  "Fabric consumption": {
    fields: [
      "Piece width incl. allowances (cm)",
      "Piece length incl. allowances (cm)",
      "Piece count",
      "Fabric width (cm)",
    ],
    defaults: [40, 60, 4, 150],
    formula:
      "Unrotated rectangular shelf layout: ceil(count ÷ floor(fabric width ÷ piece width)) × piece length. Not optimized; excludes shrinkage and print matching.",
    run: ([w, l, n, f]) => {
      if (w <= 0 || l <= 0 || !Number.isInteger(n) || n < 1 || f < w)
        throw Error(
          "Enter positive piece dimensions, a whole count, and fabric wider than the piece",
        );
      return `${((Math.ceil(n / Math.floor(f / w)) * l) / 100).toFixed(2)} m · bounding-box estimate`;
    },
  },
  "Sleeve length": {
    fields: [
      "Finished sleeve length (cm)",
      "Cap seam allowance (cm)",
      "Hem turn total (cm)",
    ],
    defaults: [30, 1, 3],
    formula:
      "Cut sleeve length = finished length + cap seam + hem. Does not draft sleeve-cap geometry.",
    run: ([l, s, h]) => `${(l + s + h).toFixed(2)} cm`,
  },
  "Armhole check": {
    fields: [
      "Front armhole seam curve (cm)",
      "Back armhole seam curve (cm)",
      "Sleeve cap seam curve (cm)",
    ],
    defaults: [22, 24, 48],
    formula:
      "Cap ease = sleeve cap curve − (front + back armhole curves), measured along stitching lines. This is a comparison, not an armhole drafting formula.",
    run: ([f, b, s]) =>
      `${(s - f - b).toFixed(2)} cm sleeve-cap ease · confirm suitability for your fabric`,
  },
  "Neckline binding": {
    fields: [
      "Neckline seam length (cm)",
      "Binding ratio (%)",
      "Joining allowance total (cm)",
    ],
    defaults: [60, 85, 2],
    formula:
      "Binding length = neckline × chosen ratio / 100 + joining allowance. Ratio must be tested on your specific fabric.",
    run: ([l, r, s]) => {
      if (r < 1 || r > 150) throw Error("Binding ratio must be 1–150%");
      return `${((l * r) / 100 + s).toFixed(2)} cm · swatch-test the chosen ratio`;
    },
  },
  "Dart intake": {
    fields: ["Total width reduction (cm)", "Number of equal darts"],
    defaults: [12, 4],
    formula:
      "Intake per dart = total reduction ÷ dart count. Does not locate or shape darts; never infer body dimensions.",
    run: ([r, n]) => {
      if (n < 1 || !Number.isInteger(n))
        throw Error("Enter a positive whole dart count");
      return `${(r / n).toFixed(2)} cm intake per dart`;
    },
  },
  "Flare arc": {
    fields: ["Radius at hem (cm)", "Sweep angle (degrees)"],
    defaults: [50, 180],
    formula: "Arc length = radius × sweep × π / 180. Allowances excluded.",
    run: ([r, a]) => {
      if (a > 360) throw Error("Sweep cannot exceed 360°");
      return `${((r * a * Math.PI) / 180).toFixed(2)} cm hem arc`;
    },
  },
  Buttonhole: {
    fields: ["Button diameter (mm)", "Button thickness (mm)"],
    defaults: [15, 3],
    formula:
      "Starting buttonhole length = diameter + thickness. Make a sample buttonhole and verify passage before sewing garment.",
    run: ([d, t]) => `${(d + t).toFixed(2)} mm · verify on a sample`,
  },
  "Facing width": {
    fields: [
      "Finished facing width (cm)",
      "Outer seam (cm)",
      "Inner turn (cm)",
    ],
    defaults: [4, 1, 1],
    formula:
      "Cut width = finished width + outer seam + inner turn. Copy the actual neckline curve separately.",
    run: ([w, s, t]) => `${(w + s + t).toFixed(2)} cm`,
  },
  "Lining length": {
    fields: [
      "Shell finished length (cm)",
      "Lining shorter by (cm)",
      "Top seam (cm)",
      "Lining hem (cm)",
    ],
    defaults: [60, 2, 1, 2],
    formula:
      "Lining cut length = shell length − hem clearance + top seam + lining hem. For a freely hanging skirt lining only.",
    run: ([l, c, s, h]) => {
      if (c >= l) throw Error("Clearance must be smaller than shell length");
      return `${(l - c + s + h).toFixed(2)} cm`;
    },
  },
  "Trouser length": {
    fields: ["Finished outseam (cm)", "Waist seam (cm)", "Hem allowance (cm)"],
    defaults: [100, 1, 4],
    formula:
      "Cut outseam = finished outseam + waist seam + hem. Separate waistband; not a trouser block draft.",
    run: ([l, s, h]) => `${(l + s + h).toFixed(2)} cm`,
  },
  "Stitch density": {
    fields: ["Stitch length (mm)"],
    defaults: [2.5],
    formula: "Stitches per inch = 25.4 ÷ stitch length.",
    run: ([l]) => {
      if (!l) throw Error("Stitch length must be positive");
      return `${(25.4 / l).toFixed(2)} stitches per inch`;
    },
  },
};
export function calculate(name, values) {
  if (!calculators[name]) throw Error("Unknown calculator");
  if (values.length !== calculators[name].fields.length)
    throw Error("Enter every required input");
  if (values.some((v) => !Number.isFinite(v) || v < 0))
    throw Error("Enter non-negative numbers");
  return calculators[name].run(values);
}
export function extractText(text) {
  const fields = [
    "waist",
    "hip",
    "bust",
    "length",
    "shoulder",
    "sleeve",
    "chest",
    "neck",
  ];
  const values = {};
  for (const f of fields) {
    const m = text.match(
      new RegExp(
        `\\b${f}\\s*[:=]?\\s*(\\d+(?:\\.\\d+)?)\\s*(cm|inches|inch|in|\"|″)?`,
        "i",
      ),
    );
    if (m)
      values[f] = Number(
        (
          Number(m[1]) * (m[2] && m[2].toLowerCase() !== "cm" ? 2.54 : 1)
        ).toFixed(2),
      );
  }
  return values;
}

export function alteration({
  current,
  desired,
  seams,
  available,
  minRemaining = 1,
}) {
  if (
    [current, desired, seams, available, minRemaining].some(
      (v) => !Number.isFinite(v) || v < 0,
    ) ||
    !current ||
    !desired ||
    !Number.isInteger(seams) ||
    seams < 1 ||
    seams > 12
  )
    throw Error(
      "Enter positive current and desired circumferences, 1–12 adjustable seams and non-negative allowances.",
    );
  const difference = desired - current,
    perEdge = Math.abs(difference) / (2 * seams),
    capacity = Math.max(0, available - minRemaining) * 2 * seams;
  return {
    difference,
    perEdge,
    capacity,
    possible: difference <= capacity,
    action:
      difference > 0 ? "let out" : difference < 0 ? "take in" : "no change",
  };
}
