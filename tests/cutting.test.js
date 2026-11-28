import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initialCuttingPieces,
  packCuttingLayout,
  compareCuttingLayouts,
} from "../src/blouse/cutting.js";
import { blouseDesigns } from "../src/blouse/catalog.js";
const pieces = [
  { id: "a", name: "आगे", width: 40, length: 45, quantity: 1 },
  { id: "b", name: "पीछे", width: 25, length: 45, quantity: 2 },
  { id: "c", name: "आस्तीन", width: 30, length: 25, quantity: 2 },
];
test("initial cutting rows are design-specific and never invent paper dimensions", () => {
  const standard = initialCuttingPieces(blouseDesigns[0]);
  assert.equal(standard.length, 3);
  assert.equal(standard[0].quantity, 1);
  for (const p of standard) {
    assert.equal(p.width, "");
    assert.equal(p.length, "");
  }
  const princess = initialCuttingPieces(
    blouseDesigns.find((d) => d.id === "princess"),
  );
  assert.equal(princess[0].id, "front-center");
  assert.equal(princess[1].id, "front-side");
  const collar = initialCuttingPieces(
    blouseDesigns.find((d) => d.id === "collar"),
  );
  assert.equal(collar[0].quantity, 2);
  assert.equal(collar.find((p) => p.id === "back").quantity, 1);
  assert.ok(collar.find((p) => p.id === "collar"));
  assert.ok(
    !initialCuttingPieces(blouseDesigns[0], "none").find(
      (p) => p.id === "sleeve",
    ),
  );
});
test("known single-layer shelf layout length and copy count", () => {
  const p = packCuttingLayout({ fabricWidth: 110, pieces, gap: 1 });
  assert.equal(p.placements.length, 5);
  assert.equal(p.requiredLength, 91);
  assert.equal(
    packCuttingLayout({
      fabricWidth: 110,
      pieces,
      gap: 1,
      method: "length-first",
    }).requiredLength,
    71,
  );
  assert.equal(p.occupiedBoxArea, 5550);
  assert.ok(p.boxUtilization > 0 && p.boxUtilization <= 100);
});
test("two algorithms actually execute with different deterministic orders", () => {
  const input = {
    fabricWidth: 100,
    gap: 0,
    pieces: [
      { name: "A", width: 70, length: 20, quantity: 1 },
      { name: "B", width: 30, length: 60, quantity: 1 },
      { name: "C", width: 60, length: 40, quantity: 1 },
      { name: "D", width: 30, length: 20, quantity: 1 },
    ],
  };
  const [widthFirst, lengthFirst] = compareCuttingLayouts(input);
  assert.equal(widthFirst.requiredLength, 120);
  assert.equal(lengthFirst.requiredLength, 80);
  assert.equal(widthFirst.placements[0].name, "A");
  assert.equal(lengthFirst.placements[0].name, "B");
});
test("packing never rotates boxes, exceeds fabric bounds or overlaps pieces", () => {
  for (const fabricWidth of [70, 90, 110, 150])
    for (const r of compareCuttingLayouts({ fabricWidth, pieces, gap: 1 })) {
      for (const p of r.placements) {
        assert.ok(
          p.x >= 0 &&
            p.y >= 0 &&
            p.x + p.width <= fabricWidth + 1e-9 &&
            p.y + p.length <= r.requiredLength,
        );
        const source = pieces.find((s) => s.id === p.id);
        assert.equal(p.width, source.width);
        assert.equal(p.length, source.length);
      }
      for (let i = 0; i < r.placements.length; i++)
        for (let j = i + 1; j < r.placements.length; j++) {
          const a = r.placements[i],
            b = r.placements[j];
          assert.ok(
            a.x + a.width <= b.x ||
              b.x + b.width <= a.x ||
              a.y + a.length <= b.y ||
              b.y + b.length <= a.y,
          );
        }
    }
});
test("missing, nonfinite and negative dimensions rejected", () => {
  for (const width of [0, -1, NaN, Infinity])
    assert.throws(() =>
      packCuttingLayout({
        fabricWidth: 110,
        pieces: [{ name: "paper", width, length: 45, quantity: 1 }],
      }),
    );
  assert.throws(() => packCuttingLayout({ fabricWidth: 0, pieces }));
  assert.throws(() => packCuttingLayout({ fabricWidth: 110, pieces, gap: -1 }));
});
test("oversized paper cannot silently rotate to fit", () =>
  assert.throws(
    () =>
      packCuttingLayout({
        fabricWidth: 100,
        pieces: [{ name: "oversize", width: 110, length: 10, quantity: 1 }],
      }),
    /ज़्यादा/,
  ));
test("quantities and output limits validated", () => {
  for (const quantity of [0, 1.5, 21])
    assert.throws(() =>
      packCuttingLayout({
        fabricWidth: 100,
        pieces: [{ name: "paper", width: 20, length: 30, quantity }],
      }),
    );
  assert.throws(() => packCuttingLayout({ fabricWidth: 100, pieces: [] }));
  assert.throws(() =>
    packCuttingLayout({
      fabricWidth: 100,
      pieces: Array.from({ length: 5 }, () => ({
        name: "paper",
        width: 20,
        length: 30,
        quantity: 20,
      })),
    }),
  );
});
