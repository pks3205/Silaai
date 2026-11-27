import { exportBlob } from "./fileExport";
export const svgPattern = (p: any) => {
  const o = p.cutOuter,
    i = p.cutInner,
    s = p.inputs.seam,
    w = (o + s) * 10;
  const edge = (r: number) => s + Math.sqrt(r * r - s * s);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${w}mm" viewBox="0 0 ${o + s} ${o + s}"><path d="M ${edge(i)} 0 L ${edge(o)} 0 A ${o} ${o} 0 0 1 0 ${edge(o)} L 0 ${edge(i)} A ${i} ${i} 0 0 0 ${edge(i)} 0 Z" fill="#faf7f2" stroke="#70263f" stroke-width=".08"/><path d="M ${s + p.radius} ${s} A ${p.radius} ${p.radius} 0 0 1 ${s} ${s + p.radius} M ${s + p.outer} ${s} A ${p.outer} ${p.outer} 0 0 1 ${s} ${s + p.outer} M ${s + p.radius} ${s} H ${s + p.outer} M ${s} ${s + p.radius} V ${s + p.outer}" fill="none" stroke="#777" stroke-dasharray=".5 .4" stroke-width=".06"/><text x="${o * 0.25}" y="${o * 0.45}" font-size="2.1" fill="#70263f">QUARTER PANEL · CUT 4</text><path d="M ${o * 0.4} ${o * 0.5} v ${o * 0.25} m -1 -2 1 2 1 -2" stroke="#70263f" fill="none" stroke-width=".1"/><text x="${o * 0.43}" y="${o * 0.65}" font-size="1.5">GRAIN</text></svg>`;
};
export const exportPatternPDF = async (pattern: any) => {
  if (!pattern) return;
  const { jsPDF } = await import("jspdf");
  const p = pattern,
    doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setFontSize(18);
  doc.text("SilaiGuru | Print calibration", 15, 22);
  doc.setFontSize(10);
  doc.text(
    [
      "Full-circle skirt · quarter panel · cut 4",
      "Print at actual size / 100%. Disable fit-to-page.",
      "Measure this square: both sides MUST be exactly 10 cm.",
      "Do not cut fabric until a toile has been fitted.",
      "Panel layout excludes waistband, closure and shrinkage.",
    ],
    15,
    35,
  );
  doc.rect(20, 75, 100, 100);
  doc.text("10 cm × 10 cm", 40, 130);
  const side = p.panelWidth * 10,
    tileW = 190,
    tileH = 267,
    cols = Math.ceil(side / tileW),
    rows = Math.ceil(side / tileH);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      doc.addPage();
      doc.setFontSize(8);
      doc.text(
        `Quarter panel · row ${r + 1}/${rows} · column ${c + 1}/${cols} · trim to frame & butt adjacent frames`,
        10,
        7,
      );
      doc.setDrawColor(150);
      doc.rect(10, 15, tileW, tileH);
      for (const [x, y] of [
        [10, 15],
        [200, 15],
        [10, 282],
        [200, 282],
      ]) {
        doc.line(x - 2, y, x + 2, y);
        doc.line(x, y - 2, x, y + 2);
      }
      const ox = 10 - c * tileW + p.inputs.seam * 10,
        oy = 15 - r * tileH + p.inputs.seam * 10;
      const arc = (rad: number, cut = false) => {
        let prev: any = null;
        const extra = cut ? Math.asin(p.inputs.seam / rad) : 0;
        for (let n = 0; n <= 1440; n++) {
          const a = -extra + ((Math.PI / 2 + 2 * extra) * n) / 1440;
          const x = ox + Math.cos(a) * rad * 10,
            y = oy + Math.sin(a) * rad * 10;
          if (
            prev &&
            x >= 10 &&
            x <= 200 &&
            y >= 15 &&
            y <= 282 &&
            prev.x >= 10 &&
            prev.x <= 200 &&
            prev.y >= 15 &&
            prev.y <= 282
          )
            doc.line(prev.x, prev.y, x, y);
          prev = { x, y };
        }
      };
      doc.setDrawColor(112, 38, 63);
      doc.setLineWidth(0.3);
      arc(p.cutInner, true);
      arc(p.cutOuter, true);
      doc.setLineDashPattern([2, 2], 0);
      arc(p.radius);
      arc(p.outer);
      doc.setLineDashPattern([], 0);
      const line = (x1: number, y1: number, x2: number, y2: number) => {
        if (y1 === y2 && y1 >= 15 && y1 <= 282 && x2 >= 10 && x1 <= 200)
          doc.line(Math.max(10, x1), y1, Math.min(200, x2), y2);
        if (x1 === x2 && x1 >= 10 && x1 <= 200 && y2 >= 15 && y1 <= 282)
          doc.line(x1, Math.max(15, y1), x2, Math.min(282, y2));
      };
      const cs = p.inputs.seam * 10;
      const inner = Math.sqrt(p.cutInner ** 2 - p.inputs.seam ** 2) * 10,
        outer = Math.sqrt(p.cutOuter ** 2 - p.inputs.seam ** 2) * 10;
      line(ox + inner, oy - cs, ox + outer, oy - cs);
      line(ox - cs, oy + inner, ox - cs, oy + outer);
      doc.setLineDashPattern([2, 2], 0);
      line(ox + p.radius * 10, oy, ox + p.outer * 10, oy);
      line(ox, oy + p.radius * 10, ox, oy + p.outer * 10);
      doc.setLineDashPattern([], 0);
      doc.text(
        `v${p.version} · cm · waist ${p.inputs.waist} · length ${p.inputs.length} · cut 4 · grain parallel to straight edge`,
        10,
        290,
      );
    }
  await exportBlob("silaiguru-circle-skirt-A4.pdf", doc.output("blob"));
};
