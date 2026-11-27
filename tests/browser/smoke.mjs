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
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:5173");
await page.waitForSelector("h1");
await page.screenshot({ path: "/tmp/silaiguru-desktop.png", fullPage: true });
await page
  .getByRole("button", { name: "Create a pattern", exact: false })
  .first()
  .click();
await page
  .getByRole("button", { name: "Calculate pattern", exact: true })
  .click();
await page.getByRole("heading", { name: "Draft details" }).waitFor();
const download = page.waitForEvent("download");
await page.getByRole("button", { name: "A4 PDF", exact: true }).click();
const pdf = await download;
assert.ok(pdf.suggestedFilename().endsWith(".pdf"));
await page.getByRole("button", { name: "Plan fabric layout" }).click();
await page.getByText("Panel fabric length", { exact: true }).waitFor();
await page
  .getByRole("button", { name: "Measurement Book", exact: true })
  .click();
await page
  .getByRole("button", { name: "Add measurements", exact: true })
  .click();
await page
  .getByRole("textbox", { name: "Profile / customer name", exact: true })
  .fill("Browser test");
await page
  .getByRole("textbox", {
    name: "Paste measurement text (specify cm or in)",
    exact: true,
  })
  .fill("waist: 30 in\nlength: 60 cm");
await page.getByRole("button", { name: "Parse labeled text" }).click();
assert.equal(
  await page
    .getByRole("spinbutton", { name: "waist (cm)", exact: true })
    .inputValue(),
  "76.2",
);
await page.getByRole("checkbox").check();
await page.getByRole("button", { name: "Confirm & save measurements" }).click();
await page
  .getByRole("heading", { name: "A home for your creativity." })
  .waitFor();
await page
  .getByRole("textbox", { name: "Your name", exact: true })
  .fill("Browser Maker");
await page
  .getByRole("textbox", { name: "Email", exact: true })
  .fill("browser-" + Date.now() + "@example.com");
await page
  .getByLabel("Password (at least 10 characters)")
  .fill("browser-password-123");
await page
  .getByRole("button", { name: "Create your account", exact: true })
  .click();
await page
  .getByRole("heading", { name: "Your measurements, digitized." })
  .waitFor();
await page.getByRole("button", { name: "Confirm & save measurements" }).click();
await page.waitForSelector(".modalBackdrop", { state: "hidden" });
await page
  .getByRole("heading", { name: "Browser test", exact: true })
  .waitFor();
for (const width of [360, 393, 768, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("http://127.0.0.1:5173");
  await page.waitForSelector(".hero");
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    ),
    false,
    `overflow at ${width}`,
  );
  if (width === 393)
    await page.screenshot({
      path: "/tmp/silaiguru-mobile.png",
      fullPage: true,
    });
}
await page.request.delete("http://127.0.0.1:5173/api/account");
assert.deepEqual(errors, []);
console.log(
  "PASS: dashboard, pattern, PDF download, cutting layout, measurement import, registration, private persistence, 4 viewport widths, no runtime errors",
);
await browser.close();
