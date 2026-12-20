import assert from "node:assert/strict";
import { chromium } from "playwright";
import fs from "node:fs";
const base = process.env.BASE_URL || "http://127.0.0.1:4174";
const data = JSON.parse(fs.readFileSync("src/collection.json", "utf8"));
assert.equal(new Set(data.map((o) => o.objectID)).size, 100);
assert(
  data.every(
    (o) =>
      o.isPublicDomain === true &&
      o.objectURL ===
        "https://www.metmuseum.org/art/collection/search/" + o.objectID,
  ),
);
assert(
  !/fictional|synthetic|db_password|db_server|test artifact/i.test(
    JSON.stringify(data),
  ),
);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page
    .on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    })
    .on("pageerror", (e) => errors.push(e.message))
    .on("requestfailed", (r) =>
      errors.push(r.url() + " " + r.failure()?.errorText),
    )
    .on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(base + "/") && !url.includes("/api/"))
      return route.continue();
    errors.push(url);
    return route.abort();
  });
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    await page.screenshot({ path: "docs/" + name + ".jpg", quality: 90 });
  };
  const galleryReady = () =>
    page.locator(".gallery img").evaluateAll((images) =>
      Promise.all(
        images.map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      ),
    );
  const goto = async (path) => {
    await page.goto(base + path, { waitUntil: "domcontentloaded" });
    await page.locator("h1").waitFor();
    await page.waitForFunction(() => document.activeElement?.id === "main");
    if (path === "/collection") await galleryReady();
    await page.waitForLoadState("networkidle");
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  const choose = (name, value) =>
    page.getByLabel(name, { exact: true }).selectOption(value);
  const widthCheck = async () =>
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      page.url() + " overflow",
    );
  await goto("/");
  await shot("home");
  assert.equal(
    await page
      .locator(".hero h1 b")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "rise",
  );
  await page
    .locator(".craft")
    .evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" }),
    );
  await page.locator("header.solid").waitFor();
  await page.locator(".craft.entered").waitFor();
  await page.locator(".craft img").evaluate((img) => img.decode());
  await shot("craft");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await button("Next spotlight").click();
  await page.locator(".spot").getByText("Mummy Mask of Khonsu").waitFor();
  await button("Previous spotlight").click();
  await page.locator(".spot").getByText("Face of Senwosret III").waitFor();
  await page
    .getByRole("link", { name: "Explore Collection", exact: true })
    .click();
  await page.locator(".tile").first().waitFor();
  await shot("collection");
  assert.equal(await page.locator(".tile").count(), 12);
  await galleryReady();
  await button("Show more objects").click();
  await page.locator(".tile").nth(23).waitFor({ state: "attached" });
  assert.equal(await page.locator(".tile").count(), 24);
  await galleryReady();
  await choose("period", "New Kingdom, Ramesside");
  await choose("dynasty", "Dynasty 19");
  await choose("material", "painted wood and cartonnage");
  await choose("type", "Funerary masks");
  await choose("Sort by", "title");
  const search = page.getByLabel("Search objects");
  await search.fill("not an artifact");
  await page.getByText(/No matches/).waitFor();
  await search.fill("86.1.4");
  await page.locator(".tile").first().waitFor();
  assert.equal(await page.locator(".tile").count(), 1);
  await page.locator(".tile").click();
  await page.getByText("Tomb of Sennedjem", { exact: false }).first().waitFor();
  await shot("artifact");
  await button("Zoom image of Mummy Mask of Khonsu").click();
  await button("Zoom in").click();
  await button("Reset zoom").click();
  await button("Zoom in").click();
  await button("Zoom out").click();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog:visible").count(), 0);
  console.log(
    "Home, navigation, gallery, four combined filters, search, progress, zoom and Escape passed",
  );
  await page.locator("summary").click();
  assert.equal(await page.locator("details[open]").count(), 0);
  await goto("/time");
  await page.locator(".period img").evaluate((img) => img.decode());
  await button("Next period").click();
  await page
    .getByRole("heading", { name: "Old Kingdom", exact: true })
    .waitFor();
  await page.locator(".period img").evaluate((img) => img.decode());
  await button("Previous period").click();
  await page
    .locator(".eras button")
    .first()
    .and(page.locator("[aria-pressed=true]"))
    .waitFor();
  await page.locator(".period img").evaluate((img) => img.decode());
  for (const item of await page.locator(".eras button").all()) {
    await item.click();
    await page.waitForFunction(
      (el) => el.getAttribute("aria-pressed") === "true",
      await item.elementHandle(),
    );
    await page.locator(".period img").evaluate((img) => img.decode());
    await galleryReady();
    assert(await page.locator(".tile").count());
  }
  await page
    .locator(".eras button")
    .filter({ hasText: /^Middle Kingdom/ })
    .click();
  await page.locator(".chips button").nth(1).click();
  await widthCheck();
  await shot("time");
  await goto("/map");
  for (const pin of await page.locator("svg g[role=button]").all()) {
    await pin.press("Enter");
    const place = await pin.getAttribute("aria-label");
    await page.waitForFunction(
      (name) =>
        new URLSearchParams(location.search).get("place") === name &&
        document.querySelector(".site h2")?.textContent === name,
      place,
    );
    await page
      .locator(".site img")
      .evaluateAll((images) => Promise.all(images.map((i) => i.decode())));
    assert.equal(
      await page.locator(".site h2").textContent(),
      await pin.getAttribute("aria-label"),
    );
  }
  await shot("map");
  await page.locator(".site select").selectOption("Giza");
  await page.locator(".site .action[href*=Giza]").waitFor();
  await page.locator(".siteRecord img").evaluate((img) => img.decode());
  await page.locator(".site .action").click();
  await page.locator(".tile").first().waitFor();
  assert.equal(await page.locator(".tile").count(), 1);
  await page
    .locator(".tile img")
    .first()
    .evaluate((img) => img.decode());
  await goto("/stories");
  await shot("stories");
  const articles = await page
    .locator(".story")
    .evaluateAll((links) => links.map((a) => a.pathname));
  assert.equal(articles.length, 3);
  for (const path of articles) {
    await goto(path);
    assert.equal(await page.locator(".chapter").count(), 3);
  }
  await goto("/about");
  await page.getByText(/Mahmoud Talha Hassan/).waitFor();
  await goto("/artifact/not-a-record");
  await page.getByText("Page not found").waitFor();
  console.log(
    "Nine historical periods, dynasty selection, eight map places, site filter, three stories, credits and 404 passed",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [360, 390, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of [
      "/",
      "/collection",
      "/time",
      "/artifact/544450",
      "/map",
      "/stories",
      articles[0],
      "/about",
    ]) {
      await goto(path);
      await widthCheck();
      if (width === 390 && path === "/") {
        await shot("mobile");
        assert.equal(
          await page
            .locator(".hero h1 b")
            .first()
            .evaluate((el) => getComputedStyle(el).animationName),
          "none",
        );
        await button("Open navigation").click();
        await page.keyboard.press("Escape");
        await button("Open navigation").waitFor();
        await button("Open navigation").click();
        await page.locator("nav").getByText("Stories").click();
        await page.locator(".story").first().waitFor();
        await page.waitForFunction(() => document.activeElement?.id === "main");
        await page.waitForLoadState("networkidle");
      }
    }
  }
  console.log(
    "Mobile menu and reduced-motion layouts checked at 360, 390, 768 and 1024 px",
  );
  await page.evaluate(
    async (ids) => {
      for (let i = 0; i < ids.length; i += 4)
        await Promise.all(
          ids.slice(i, i + 4).map(async (id) => {
            for (const suffix of ["", "-large"]) {
              const img = new Image();
              img.src = "/art/" + id + suffix + ".webp";
              await img.decode();
              if (!img.naturalWidth) throw Error(id);
            }
          }),
        );
    },
    data.map((o) => o.objectID),
  );
  console.log("All 200 WebP files decoded");
  assert.deepEqual(errors, []);
  console.log(
    "No console errors, page exceptions, failed requests or external network dependencies",
  );
} finally {
  await browser.close();
}
