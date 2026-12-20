import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
});
try {
  const page = await browser.newPage({
    viewport: { width: 768, height: 1024 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://127.0.0.1:5174/", { waitUntil: "networkidle" });
  await page.locator(".hero h1").waitFor();
  await page.waitForTimeout(900);
  await page.screenshot({ path: "docs/tablet.jpg", quality: 90 });
  await page.getByRole("button", { name: "Previous spotlight" }).click();
  await page.locator(".spot a[href='/artifact/544690']").waitFor();
  await page.locator(".spot a").click();
  await page.locator(".viewer").waitFor();
  await page.locator("header .brand").click();
  await page.getByRole("button", { name: "Next spotlight" }).click();
  await page.locator(".spot a[href='/artifact/544709']").waitFor();
  await page.locator(".places a").filter({ hasText: "Giza" }).click();
  await page.getByRole("heading", { name: "Giza", exact: true }).waitFor();
  await page.locator(".siteRecord img").evaluate((img) => img.decode());
  assert.deepEqual(errors, []);
  console.log(
    "5174 tablet carousel, artifact, return to home and map deep link passed",
  );
} finally {
  await browser.close();
}
