import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:5174/", {
    waitUntil: "networkidle",
  });
  await page.addStyleTag({
    content: `
 header{border:none;background:none!important;height:132px}
 nav,.hero .action,.heroBottom,footer,.wrap{display:none}
 .hero{min-height:630px;height:630px;padding-top:140px;padding-bottom:52px}
 .heroCopy h1{font-size:88px;line-height:1}
 .heroCopy h1 span,.heroArt{transform:none!important;opacity:1!important}
 .heroArt img{object-position:center 35%}
 .brand{font-size:30px}
 `,
  });
  await page.locator(".heroArt img").evaluate(async (img) => {
    await img.decode();
    await document.fonts.ready;
  });
  await page.screenshot({ path: "public/social.jpg", quality: 92 });
} finally {
  await browser.close();
}
