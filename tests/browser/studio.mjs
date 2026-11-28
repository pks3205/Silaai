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
const base = process.env.BASE_URL || "http://127.0.0.1:5173";
for (const width of [360, 393, 768, 1440]) {
  await page.setViewportSize({ width, height: 1000 });
  await page.goto(base);
  await page.locator(".sTemplate").first().waitFor();
  assert.equal(await page.locator(".sTemplate").count(), 3);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.screenshot({
    path: `/tmp/studio-home-${width}.png`,
    fullPage: true,
  });
}
for (let i = 0; i < 3; i++) {
  await page.goto(base);
  await page.locator(".sTemplate").nth(i).click();
  await page.locator(".sStartForm input").fill("अभ्यास " + i);
  await page.locator(".sStartForm button").click();
  await page.locator(".sWorkPanel").waitFor();
  await page.getByRole("button", { name: "सेव करें • सभी हिस्से देखें" }).click();
  await page.locator(".sPartsChips").waitFor();
  const count = await page.locator(".sPartsChips button").count();
  assert.ok(count >= 6);
  for (let j = 0; j < count; j++) {
    await page.locator(".sPartsChips button").nth(j).click();
    assert.ok((await page.locator(".sJoinsList li").count()) > 0);
  }
  await page.getByRole("button", { name: "कपड़े पर पूरा लेआउट देखें" }).click();
  await page.locator(".sFabric svg").waitFor();
  assert.equal(await page.locator(".sLayoutChoices button").count(), 2);
  await page.locator(".sLayoutChoices button").last().click();
  assert.ok((await page.locator(".sAllPieces>div").count()) >= count);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "लेआउट शेयर करें" }).click();
  assert.ok((await download).suggestedFilename().endsWith(".svg"));
  await page.getByRole("button", { name: "जोड़ना सीखें" }).click();
  await page.locator(".sInstruction").waitFor();
  const steps = await page.locator("select option").count();
  assert.ok(steps >= 9);
  for (let n = 0; n < steps; n++) {
    await page.locator("select").selectOption(String(n));
    await page.waitForTimeout(40);
    assert.ok((await page.locator(".sInstructionList li").count()) >= 3);
  }
  await page.locator("select").selectOption("2");
  await page.locator(".sCheck input").check();
  await page.waitForTimeout(100);
  await page.reload();
  await page.locator(".sMyProjects").click();
  await page.getByRole("button", { name: "जारी रखें" }).first().click();
  await page.locator(".sStepsNav button").last().click();
  assert.equal(await page.locator("select").inputValue(), "2");
  assert.equal(await page.locator(".sCheck input").isChecked(), true);
  for (const width of [360, 393, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
}
assert.deepEqual(errors, []);
console.log(
  "Guided studio: 3 templates, all parts/steps, exports, persistence, four widths: PASS",
);
await browser.close();
