/** Packs supplied, full-size paper-pattern bounding boxes, not body measurements. Units: cm. */
export function initialCuttingPieces(design, sleeve = "short") {
  const frontOpening = design.closure.startsWith("सामने");
  const pieces = design.princess
    ? [
        { id: "front-center", name: "आगे का बीच वाला पैनल", quantity: 2 },
        { id: "front-side", name: "आगे का साइड पैनल", quantity: 2 },
      ]
    : [{ id: "front", name: "आगे का हिस्सा", quantity: frontOpening ? 2 : 1 }];
  pieces.push({
    id: "back",
    name: "पीछे का हिस्सा",
    quantity: frontOpening ? 1 : 2,
  });
  if (sleeve !== "none")
    pieces.push({ id: "sleeve", name: "आस्तीन", quantity: 2 });
  if (design.neck === "collar")
    pieces.push({ id: "collar", name: "कॉलर / पट्टी", quantity: 2 });
  return pieces.map((p) => ({ ...p, width: "", length: "" }));
}
export function packCuttingLayout({
  fabricWidth,
  pieces,
  gap = 1,
  method = "width-first",
}) {
  if (!Number.isFinite(fabricWidth) || fabricWidth < 20 || fabricWidth > 300)
    throw Error("इस्तेमाल लायक कपड़े की चौड़ाई 20–300 सेमी भरें।");
  if (!Number.isFinite(gap) || gap < 0 || gap > 10)
    throw Error("टुकड़ों के बीच की जगह 0–10 सेमी भरें।");
  if (!["width-first", "length-first"].includes(method))
    throw Error("सही लेआउट तरीका चुनें।");
  if (!Array.isArray(pieces) || !pieces.length || pieces.length > 20)
    throw Error("1 से 20 कागज़ी पैटर्न के माप भरें।");
  let expanded = [];
  for (const p of pieces) {
    if (
      !p.name?.trim() ||
      !Number.isFinite(p.width) ||
      !Number.isFinite(p.length) ||
      p.width <= 0 ||
      p.length <= 0 ||
      p.width > 300 ||
      p.length > 300 ||
      !Number.isInteger(p.quantity) ||
      p.quantity < 1 ||
      p.quantity > 20
    )
      throw Error("हर टुकड़े का नाम, पूरी चौड़ाई, लंबाई और 1–20 की पूरी संख्या भरें।");
    if (p.width > fabricWidth)
      throw Error(
        `${p.name}: पैटर्न की चौड़ाई कपड़े की इस्तेमाल लायक चौड़ाई से ज़्यादा है। इसे घुमाकर अपने-आप फिट नहीं किया जाएगा।`,
      );
    for (let i = 0; i < p.quantity; i++) expanded.push({ ...p, copy: i + 1 });
  }
  if (expanded.length > 80) throw Error("एक लेआउट में अधिकतम 80 टुकड़े रख सकते हैं।");
  expanded.sort((a, b) =>
    method === "width-first"
      ? b.width - a.width || b.length - a.length
      : b.length - a.length || b.width - a.width,
  );
  const rows = [];
  const placements = [];
  for (const p of expanded) {
    let row = rows.find(
      (r) =>
        p.length <= r.height && r.used + gap + p.width <= fabricWidth + 1e-9,
    );
    if (!row) {
      row = {
        y: rows.length ? rows.at(-1).y + rows.at(-1).height + gap : 0,
        height: p.length,
        used: 0,
      };
      rows.push(row);
    }
    const x = row.used === 0 ? 0 : row.used + gap;
    placements.push({ ...p, x, y: row.y });
    row.used = x + p.width;
  }
  const requiredLength = rows.at(-1).y + rows.at(-1).height;
  const occupiedBoxArea = placements.reduce(
    (sum, p) => sum + p.width * p.length,
    0,
  );
  return {
    version: "paper-box-shelf-1",
    fabricWidth,
    gap,
    method,
    placements,
    requiredLength,
    occupiedBoxArea,
    boxUtilization: (occupiedBoxArea / (fabricWidth * requiredLength)) * 100,
  };
}
export function compareCuttingLayouts(inputs) {
  return ["width-first", "length-first"].map((method) =>
    packCuttingLayout({ ...inputs, method }),
  );
}
