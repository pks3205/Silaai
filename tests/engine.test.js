import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cm,
  circleSkirt,
  layout,
  calculate,
  extractText,
  calculators,
  alteration,
} from "../src/engine.js";
test("inch conversion exact", () => assert.equal(cm(10, "in"), 25.4));
test("circle skirt finished waist circumference and length", () => {
  const p = circleSkirt({ waist: 76, length: 60, ease: 2 });
  assert.ok(Math.abs(p.radius * 2 * Math.PI - 78) < 1e-10);
  assert.equal(p.outer - p.radius, 60);
  assert.equal(p.cutInner, p.radius - 1);
  assert.equal(p.cutOuter, p.outer + 2);
});
test("reject invalid drafting values", () => {
  for (const input of [
    { waist: 0, length: 60 },
    { waist: 76, length: NaN },
    { waist: 76, length: 60, seam: 8 },
    { waist: 30, length: 50, seam: 4 },
  ])
    assert.throws(() => circleSkirt(input));
});
test("layout never fits a piece on too-narrow fabric", () => {
  const p = circleSkirt({ waist: 76, length: 60 });
  assert.equal(layout(p, 40).fits, false);
  const l = layout(p, 160);
  assert.equal(l.rows, 2);
  assert.ok(l.utilization > 0 && l.utilization < 100);
  assert.ok(l.across * p.panelWidth <= 160);
});
test("text parsing preserves units and missing values", () => {
  assert.deepEqual(extractText("Waist: 30 in; Length: 60 cm"), {
    waist: 76.2,
    length: 60,
  });
  assert.deepEqual(extractText("No measurements"), {});
  assert.deepEqual(extractText("Waist: 76 CM"), { waist: 76 });
  assert.deepEqual(extractText("Waist: -30 cm"), {});
});
const cases = [
  [
    "Circle skirt",
    [2 * Math.PI * 10, 50],
    "Waist radius 10.00 cm · hem radius 60.00 cm",
  ],
  ["Fabric cost", [2.5, 350], "₹875.00"],
  ["Shrinkage", [95, 5], "100.00 cm before washing"],
  ["Seam allowance", [40, 1], "42.00 cm"],
  ["Hem allowance", [60, 1, 2], "63.00 cm"],
  ["Elastic", [100, 10, 2], "92.00 cm · test fit before joining"],
  ["Pleats", [60, 6, 2], "84.00 cm"],
  ["Button spacing", [40, 6], "8.00 cm between centres"],
  ["Waistband", [76, 2, 3, 1], "83.00 cm"],
  ["Stitch density", [2.54], "10.00 stitches per inch"],
];
for (const [name, values, expected] of cases)
  test(name + " known reference case", () =>
    assert.equal(calculate(name, values), expected),
  );
const extra = [
  ["Fabric consumption", [40, 60, 4, 150], "1.20 m · bounding-box estimate"],
  ["Sleeve length", [30, 1, 3], "34.00 cm"],
  [
    "Armhole check",
    [22, 24, 48],
    "2.00 cm sleeve-cap ease · confirm suitability for your fabric",
  ],
  ["Neckline binding", [60, 85, 2], "53.00 cm · swatch-test the chosen ratio"],
  ["Dart intake", [12, 4], "3.00 cm intake per dart"],
  ["Flare arc", [50, 180], "157.08 cm hem arc"],
  ["Buttonhole", [15, 3], "18.00 mm · verify on a sample"],
  ["Facing width", [4, 1, 1], "6.00 cm"],
  ["Lining length", [60, 2, 1, 2], "61.00 cm"],
  ["Trouser length", [100, 1, 4], "105.00 cm"],
];
for (const [name, values, expected] of extra)
  test(name + " reference case", () =>
    assert.equal(calculate(name, values), expected),
  );
test("every calculator has a reference case", () =>
  assert.equal(cases.length + extra.length, Object.keys(calculators).length));
test("alteration feasibility reserves minimum seam allowance", () => {
  assert.deepEqual(
    alteration({ current: 76, desired: 80, seams: 2, available: 2 }),
    {
      difference: 4,
      perEdge: 1,
      capacity: 4,
      possible: true,
      action: "let out",
    },
  );
  assert.equal(
    alteration({ current: 76, desired: 82, seams: 2, available: 2 }).possible,
    false,
  );
  assert.equal(
    alteration({ current: 80, desired: 76, seams: 2, available: 1 }).perEdge,
    1,
  );
});
test("invalid calculator inputs rejected", () => {
  assert.throws(() => calculate("Shrinkage", [100, 100]));
  assert.throws(() => calculate("Button spacing", [40, 1]));
  assert.throws(() => calculate("Pleats", [40, 1.5, 2]));
  assert.throws(() => calculate("Fabric cost", [-1, 20]));
  assert.throws(() => calculate("Fabric cost", [20]));
});
