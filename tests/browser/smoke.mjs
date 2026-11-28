import { chromium } from "@playwright/test";
import bundledChromium from "@sparticuz/chromium";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
const libs = tmpdir() + "/silaiguru-browser-libs";
mkdirSync(libs, { recursive: true });
writeFileSync(
  libs + "/al2023.tar",
  brotliDecompressSync(
    readFileSync("node_modules/@sparticuz/chromium/bin/al2023.tar.br"),
  ),
);
execFileSync("tar", ["xf", libs + "/al2023.tar", "-C", libs]);
const browser = await chromium.launch({
  executablePath: await bundledChromium.executablePath(),
  args: bundledChromium.args,
  headless: true,
  env: { ...process.env, LD_LIBRARY_PATH: libs + "/lib" },
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const base =
  (process.env.BASE_URL || "http://127.0.0.1:5173") + "/?view=designs";
await page.goto(base);
await page.waitForSelector(".bDesignCard");
await page.evaluate(() => document.fonts.ready);
assert.equal(await page.locator(".bDesignCard").count(), 12);
assert.equal(await page.locator("html").getAttribute("lang"), "hi");
await page.screenshot({ path: "/tmp/blouse-desktop.png", fullPage: true });
await page
  .getByRole("textbox", { name: "डिज़ाइन खोजें", exact: true })
  .fill("कीहोल");
assert.equal(await page.locator(".bDesignCard").count(), 1);
await page.locator(".bCardTitle").click();
await page.getByRole("button", { name: "पीछे", exact: true }).click();
await page
  .getByRole("img", { name: "ब्लाउज़ का पीछे का सांकेतिक स्केच", exact: true })
  .waitFor();
await page.getByRole("button", { name: "सेज हरा", exact: true }).click();
await page.getByLabel("आस्तीन कैसी रखें?").selectOption("puff");
await page.getByLabel("सेव करने का नाम").fill("रीना की हरी साड़ी");
await page
  .getByRole("textbox", { name: /अपनी बात लिखें/ })
  .fill("पीछे कीहोल, पफ आस्तीन।");
const download = page.waitForEvent("download");
await page.getByRole("button", { name: "स्केच सेव / शेयर करें" }).click();
assert.ok((await download).suggestedFilename().endsWith(".svg"));
await page
  .getByRole("button", { name: "यह डिज़ाइन सेव करें", exact: true })
  .click();
await page.waitForSelector('[role="dialog"]', { state: "hidden" });
await page
  .getByRole("button", { name: /मेरे डिज़ाइन/ })
  .first()
  .click();
await page
  .getByRole("heading", { name: "रीना की हरी साड़ी", exact: true })
  .waitFor();
await page.reload();
await page.waitForSelector(".bDesignCard");
await page
  .getByRole("button", { name: /मेरे डिज़ाइन/ })
  .first()
  .click();
await page
  .getByRole("heading", { name: "रीना की हरी साड़ी", exact: true })
  .waitFor();
await page.getByRole("button", { name: "मेरी माप-बुक", exact: true }).click();
await page.getByRole("button", { name: "नए माप लिखें", exact: true }).click();
await page.getByRole("textbox", { name: "नाम", exact: true }).fill("रीना");
await page.getByLabel("आप किस इकाई में लिखेंगे?").selectOption("in");
await page
  .getByRole("spinbutton", { name: "बस्ट / छाती का घेरा", exact: true })
  .fill("36");
await page
  .getByRole("spinbutton", { name: "कमर का घेरा", exact: true })
  .fill("30");
await page.getByRole("checkbox").check();
await page
  .getByRole("button", { name: "जाँचे हुए माप सेव करें", exact: true })
  .click();
await page.getByRole("heading", { name: "रीना", exact: true }).waitFor();
assert.match(await page.locator(".bMeasureCard").textContent(), /91.44/);
assert.match(await page.locator(".bMeasureCard").textContent(), /76.2/);
assert.equal(await page.locator(".bMeasureCard dd").count(), 2);
await page.reload();
await page.waitForSelector(".bDesignCard");
await page.getByRole("button", { name: "मेरी माप-बुक", exact: true }).click();
await page.getByRole("heading", { name: "रीना", exact: true }).waitFor();
await page
  .getByRole("button", { name: "रीना के माप हटाएँ", exact: true })
  .click();
await page.getByRole("button", { name: "नहीं, रहने दें", exact: true }).click();
assert.equal(await page.locator(".bMeasureCard").count(), 1);
await page
  .getByRole("button", { name: "रीना के माप हटाएँ", exact: true })
  .click();
await page.getByRole("button", { name: "हाँ, हटा दें", exact: true }).click();
await page.waitForSelector(".bMeasureCard", { state: "hidden" });
for (const width of [360, 393, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(base);
  await page.waitForSelector(".bDesignCard");
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    ),
    false,
    `page overflow at ${width}`,
  );
  if (width === 393)
    await page.screenshot({ path: "/tmp/blouse-mobile.png", fullPage: true });
  await page.locator(".bCardTitle").first().click();
  await page.getByRole("dialog").waitFor();
  assert.equal(
    await page.evaluate(
      () =>
        document.querySelector('[role="dialog"]').scrollWidth >
        document.querySelector('[role="dialog"]').clientWidth + 1,
    ),
    false,
    `dialog overflow at ${width}`,
  );
  await page.getByRole("button", { name: "बंद करें", exact: true }).click();
}
// Cutting guide: no inferred paper sizes; two real packing alternatives.
await page.setViewportSize({ width: 1100, height: 900 });
await page.goto(base);
await page.waitForSelector(".bDesignCard");
await page.locator(".bCardTitle").first().click();
await page
  .getByRole("button", { name: "कटिंग और कपड़े का लेआउट देखें", exact: true })
  .click();
await page
  .getByRole("heading", { name: "कटिंग कैसे होगी?", exact: true })
  .waitFor();
await page.getByRole("button", { name: "आस्तीन", exact: true }).click();
await page
  .getByRole("img", { name: "आस्तीन का सांकेतिक कटिंग चित्र", exact: true })
  .waitFor();
await page.getByRole("button", { name: "२. कपड़े पर लेआउट", exact: true }).click();
assert.equal(
  await page
    .getByRole("spinbutton", { name: "front चौड़ाई", exact: true })
    .inputValue(),
  "",
);
assert.equal(
  await page
    .getByRole("button", { name: "दो लेआउट बनाएँ", exact: true })
    .isDisabled(),
  true,
);
await page.getByLabel("कपड़े की इस्तेमाल लायक चौड़ाई (सेमी)").fill("110");
await page.getByLabel("पास में कुल लंबाई (सेमी, वैकल्पिक)").fill("60");
for (const [id, w, l] of [
  ["front", "40", "45"],
  ["back", "25", "45"],
  ["sleeve", "30", "25"],
]) {
  await page
    .getByRole("spinbutton", { name: id + " चौड़ाई", exact: true })
    .fill(w);
  await page
    .getByRole("spinbutton", { name: id + " लंबाई", exact: true })
    .fill(l);
}
await page.getByRole("checkbox").check();
await page.getByRole("button", { name: "दो लेआउट बनाएँ", exact: true }).click();
await page
  .getByRole("img", { name: "कपड़े पर कटिंग बॉक्स लेआउट 1", exact: true })
  .waitFor();
assert.match(await page.locator(".cCompare").textContent(), /91.0/);
assert.match(await page.locator(".cCompare").textContent(), /71.0/);
assert.equal(await page.locator(".cPlacementList li").count(), 5);
assert.match(await page.locator(".cShort").textContent(), /31.0/);
await page.locator(".cCompare button").nth(1).click();
assert.match(await page.locator(".cShort").textContent(), /11.0/);
const cuttingDownload = page.waitForEvent("download");
await page
  .getByRole("button", { name: "लेआउट सेव / शेयर करें", exact: true })
  .click();
assert.equal(
  (await cuttingDownload).suggestedFilename(),
  "SilaiGuru-blouse-layout.svg",
);
for (const width of [360, 393, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  assert.equal(
    await page.evaluate(
      () =>
        document.querySelector('[role="dialog"]').scrollWidth >
        document.querySelector('[role="dialog"]').clientWidth + 1,
    ),
    false,
    `cutting dialog overflow at ${width}`,
  );
}
await page.setViewportSize({ width: 1100, height: 900 });
await page.screenshot({
  path: "/tmp/blouse-cutting-layout.png",
  fullPage: true,
});
await page.getByRole("button", { name: "३. काटने का क्रम", exact: true }).click();
await page
  .getByRole("button", { name: "मैंने यह जाँच लिया", exact: true })
  .first()
  .click();
assert.equal(
  await page.getByRole("button", { name: "जाँच ली है", exact: true }).count(),
  1,
);
await page.getByRole("button", { name: "२. कपड़े पर लेआउट", exact: true }).click();
await page
  .getByRole("spinbutton", { name: "front चौड़ाई", exact: true })
  .fill("120");
assert.equal(await page.locator(".cResults").count(), 0);
await page.getByRole("checkbox").check();
await page.getByRole("button", { name: "दो लेआउट बनाएँ", exact: true }).click();
await page.getByRole("alert").waitFor();
assert.match(await page.getByRole("alert").textContent(), /ज़्यादा/);
assert.deepEqual(errors, []);
console.log(
  "PASS: 12 blouse designs, Hindi search, front/back view, color/sleeve customization, SVG export, save/reload, inch-to-cm measurements, no invented missing values, delete confirmation, 4 viewport widths, cutting-piece guide, two measured layouts, short-fabric warning, layout export, no-overflow cutting dialog, stale-result invalidation, oversize rejection, no page exceptions",
);
await browser.close();
