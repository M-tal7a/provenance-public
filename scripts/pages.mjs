// Static route documents let crawlers read metadata without executing the application.
import fs from "node:fs";
import { render } from "../.cache/ssr/render.js";
import { resolve } from "node:path";
const origin =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "");
const host = origin ? origin.replace(/\/+$/, "") : "";
const base = fs.readFileSync("dist/index.html", "utf8");
const data = JSON.parse(fs.readFileSync("src/collection.json", "utf8"));
const routes = [
  [
    "collection",
    "Explore the collection",
    `Browse ${data.length} Egyptian artifacts by material, dynasty, period and type.`,
  ],
  [
    "time",
    "Journey through time",
    "Follow Egyptian history through sculpture, jewelry, papyri and burial objects.",
  ],
  [
    "map",
    "Discover Egypt",
    "Find museum objects on a map of the Nile Valley, from Giza to Thebes.",
  ],
  [
    "stories",
    "Stories",
    "Read about the people who made, used and cared for Egyptian objects.",
  ],
  [
    "about",
    "About",
    "An independent educational project by Mahmoud Talha, based on a team information modeling project.",
  ],
  [
    "stories/a-mask-for-khonsu",
    "A mask for Khonsu",
    "A painted burial mask and a family tomb at Deir el-Medina.",
  ],
  [
    "stories/the-eye-of-hatshepsut",
    "The eye of Hatshepsut",
    "Follow three restorations of an ancient limestone sculpture.",
  ],
  [
    "stories/an-unwritten-name",
    "A king without an inscription",
    "How a fragment of red quartzite came to bear the name of Senwosret III.",
  ],
  ...data.map((o) => [
    "artifact/" + o.objectID,
    o.title,
    [o.period, o.objectDate, o.medium, "The Met · " + o.accessionNumber].join(
      " · ",
    ),
  ]),
];
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
function prerender(route, html) {
  const content = render("/" + route);
  return html.replace(
    '<div id="root"></div>',
    () =>
      '<div id="root" data-route="' +
      (route ? "/" + route : "") +
      '">' +
      content +
      "</div>",
  );
}
fs.writeFileSync(
  "dist/index.html",
  prerender(
    "",
    base.replace(
      "</head>",
      '<link rel="preload" as="image" fetchpriority="high" media="(max-width:799px)" href="' + (process.env.BASE_PATH || "/") + 'portrait.webp"></head>',
    ),
  ),
);
function page(route, t, d) {
  const title = escape(t) + " · PROVENANCE",
    desc = escape(d),
    url = host + "/" + route;
  return prerender(
    route,
    base
      .replace(/<title>.*?<\/title>/, "<title>" + title + "</title>")
      .replace(/(property="og:title" content=")[^"]*/, "$1" + title)
      .replace(
        /((?:property="og:description"|name="description") content=")[^"]*/g,
        "$1" + desc,
      )
      .replace(/(property="og:url" content=")[^"]*/, "$1" + url)
      .replace(
        "</head>",
        (host ? '<link rel="canonical" href="' + url + '">' : "") + "</head>",
      ),
  );
}
for (const [path, title, desc] of routes) {
  const dir = resolve("dist", path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + "/index.html", page(path, title, desc));
}
fs.writeFileSync(
  "dist/404.html",
  page("404", "Page not found", "Return to the museum.").replace(
    "</head>",
    '<meta name="robots" content="noindex"></head>',
  ),
);
if (host) {
  fs.writeFileSync(
    "dist/sitemap.xml",
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      ["", ...routes.map((r) => r[0])]
        .map((r) => "<url><loc>" + host + "/" + r + "</loc></url>")
        .join("") +
      "</urlset>",
  );
  fs.writeFileSync(
    "dist/robots.txt",
    "User-agent: *\nAllow: /\nSitemap: " + host + "/sitemap.xml\n",
  );
}
for (const family of ["dm-sans", "cormorant-garamond"])
  fs.copyFileSync(
    "node_modules/@fontsource/" + family + "/LICENSE",
    "dist/" + family + "-license.txt",
  );
