import { test } from "node:test";
import assert from "node:assert/strict";
import {
  practiceTemplates,
  createPracticeProject,
  validateStudioProject,
  sewingSteps,
  joinLegend,
} from "../src/studio/templates.js";
import { compareCuttingLayouts } from "../src/blouse/cutting.js";
test("three illustrative templates have complete named, prefilled pieces", () => {
  assert.equal(practiceTemplates.length, 3);
  for (const t of practiceTemplates) {
    assert.equal(new Set(t.pieces.map((p) => p.id)).size, t.pieces.length);
    for (const p of t.pieces) {
      assert.ok(p.name && p.role && p.grain && p.material && p.joins.length);
      assert.ok(p.width > 0 && p.length > 0 && p.quantity > 0);
    }
    assert.equal(t.construction, "unlined-facing");
    assert.ok(t.pieces.find((p) => p.id === "neck-front"));
    assert.ok(t.pieces.find((p) => p.id === "neck-back"));
    assert.ok(t.pieces.find((p) => p.id === "placket"));
  }
});
test("renaming a project never resizes or verifies illustrative data", () => {
  const p = createPracticeProject(
    "basic-round",
    "रीना",
    "id-1",
    "2026-11-27T00:00:00Z",
  );
  const copy = createPracticeProject(
    "basic-round",
    "सीमा",
    "id-2",
    "2026-11-27T00:00:00Z",
  );
  assert.notEqual(p.name, copy.name);
  assert.deepEqual(p.measurements, copy.measurements);
  assert.deepEqual(p.pieces, copy.pieces);
  assert.equal(p.provenance, "illustrative-practice-v1");
  assert.equal(validateStudioProject(p), p);
});
test("template copies are isolated from originals and other projects", () => {
  const p = createPracticeProject("basic-round", "पहला", "a"),
    q = createPracticeProject("basic-round", "दूसरा", "b");
  const before = practiceTemplates[0].pieces[0].width;
  p.pieces[0].width = 99;
  p.pieces[0].joins.push("test");
  p.measurements.bust = 110;
  assert.equal(q.pieces[0].width, before);
  assert.equal(practiceTemplates[0].pieces[0].width, before);
  assert.ok(!q.pieces[0].joins.includes("test"));
  assert.notEqual(q.measurements.bust, p.measurements.bust);
});
test("all teaching templates produce bounded nonoverlapping single-layer layouts", () => {
  for (const t of practiceTemplates)
    for (const r of compareCuttingLayouts({
      fabricWidth: t.fabricWidth,
      pieces: t.pieces,
      gap: t.gap,
    })) {
      assert.equal(
        r.placements.length,
        t.pieces.reduce((n, p) => n + p.quantity, 0),
      );
      for (const p of r.placements)
        assert.ok(
          p.x >= 0 &&
            p.x + p.width <= r.fabricWidth &&
            p.y >= 0 &&
            p.y + p.length <= r.requiredLength,
        );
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
test("every sewing step references real kit parts and has instructions, tools, mistakes, checks", () => {
  for (const t of practiceTemplates) {
    const steps = sewingSteps(t);
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length);
    assert.ok(steps.length >= 9);
    for (const s of steps) {
      assert.ok(
        s.title &&
          s.tools &&
          s.check &&
          s.mistake &&
          s.instructions.length >= 3,
      );
      for (const id of s.parts) assert.ok(t.pieces.some((p) => p.id === id));
      if (!["check", "dart"].includes(s.join))
        assert.ok(joinLegend.some((j) => j.code === s.join));
    }
  }
});
test("sleeveless and princess guides do not substitute incompatible sleeve or dart steps", () => {
  const sleeveless = sewingSteps(
    practiceTemplates.find((t) => t.sleeve === "none"),
  );
  assert.ok(sleeveless.some((s) => s.id === "armfacing"));
  assert.ok(!sleeveless.some((s) => s.id === "sleeveattach"));
  const princess = sewingSteps(
    practiceTemplates.find((t) => t.id === "princess-round"),
  );
  assert.ok(princess.some((s) => s.id === "panels"));
  assert.ok(!princess.some((s) => s.id === "darts"));
});
test("bad names, missing templates, invalid dimensions and false verification provenance rejected", () => {
  assert.throws(() => createPracticeProject("missing", "नाम", "id"));
  assert.throws(() => createPracticeProject("basic-round", "  ", "id"));
  for (const mutate of [
    (p) => (p.pieces[0].width = 0),
    (p) => (p.fabricWidth = 0),
    (p) => (p.completed = [-1]),
    (p) => (p.provenance = "professionally-verified"),
    (p) => (p.measurements.bust = NaN),
  ]) {
    const p = createPracticeProject("basic-round", "नाम", "id");
    mutate(p);
    assert.throws(() => validateStudioProject(p));
  }
});
