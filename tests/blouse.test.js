import { test } from "node:test";
import assert from "node:assert/strict";
import {
  blouseDesigns,
  filterBlouses,
  measurementFields,
  validateMeasurements,
  toCentimetres,
} from "../src/blouse/catalog.js";
test("blouse-only catalogue has unique working designs", () => {
  assert.equal(blouseDesigns.length, 12);
  assert.equal(new Set(blouseDesigns.map((d) => d.id)).size, 12);
  for (const d of blouseDesigns) {
    assert.ok(d.name && d.neck && d.back && d.tip && d.closure && d.fabric);
    assert.ok(["सिंपल", "डिज़ाइनर", "बैक डिज़ाइन"].includes(d.category));
  }
});
test("Hindi catalogue search and category filters", () => {
  assert.equal(filterBlouses("कीहोल")[0].id, "keyhole");
  assert.equal(filterBlouses("", "बैक डिज़ाइन").length, 2);
  assert.equal(filterBlouses("does not exist").length, 0);
  assert.equal(filterBlouses().length, 12);
});
test("inch measurements convert to canonical cm", () => {
  assert.equal(toCentimetres(10, "in"), 25.4);
  assert.deepEqual(
    validateMeasurements({ bust: "36", waist: "30", frontneck: "" }, "in"),
    { bust: 91.44, waist: 76.2 },
  );
});
test("missing blouse dimensions are not invented", () => {
  assert.deepEqual(
    validateMeasurements({ bust: "90", shoulder: "", length: "" }, "cm"),
    { bust: 90 },
  );
  assert.throws(() => validateMeasurements({}));
});
test("invalid blouse measurements and unknown units are rejected", () => {
  for (const val of ["-1", "0", "NaN", "301", "Infinity"])
    assert.throws(() => validateMeasurements({ bust: val }, "cm"));
  assert.throws(() => validateMeasurements({ unknown: 90 }));
  assert.throws(() => validateMeasurements({ bust: 90 }, "feet"));
});
test("blouse measurement fields have Hindi instructions and unique keys", () => {
  assert.equal(
    new Set(measurementFields.map((f) => f.id)).size,
    measurementFields.length,
  );
  for (const f of measurementFields) assert.ok(f.label && f.hint);
});
