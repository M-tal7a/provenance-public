import fs from "node:fs";
import assert from "node:assert/strict";
const data = JSON.parse(fs.readFileSync("src/collection.json", "utf8"));
const html = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => f.endsWith(".html"));
assert.equal(html.length, 110);
for (const path of html) {
  const contents = fs.readFileSync("dist/" + path, "utf8");
  assert(contents.includes("<h1"), path);
  assert(contents.includes('property="og:image"'), path);
  assert(
    !/DB_PASSWORD|DB_USER|\.env\b|SQLDriverConnect|127\.0\.0\.1:8000|SYN:\d/i.test(
      contents,
    ),
    path,
  );
}
for (const item of data) {
  const html = fs.readFileSync(
    "dist/artifact/" + item.objectID + "/index.html",
    "utf8",
  );
  assert(html.includes(item.objectURL));
  assert(html.includes(item.accessionNumber));
  for (const size of ["", "-large"]) {
    const image = fs.readFileSync("dist/art/" + item.objectID + size + ".webp");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  }
}
assert(!fs.existsSync("dist/.env"));
console.log(
  "110 route documents including 404, 100 accession and source matches, 200 WebPs verified",
);
