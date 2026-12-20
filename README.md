# PROVENANCE

**Discover the Stories Behind Ancient Egypt.**

[![Home page](docs/home.jpg)](docs/home.jpg)

A standalone, independent educational museum by Mahmoud Talha. Explore 100 real objects from The Metropolitan Museum of Art through photography, a historical timeline, a map of the Nile Valley and three illustrated stories. The site is independent of The Met and is not an official museum website.

[Gallery](docs/collection.jpg) · [Object record](docs/artifact.jpg) · [Timeline](docs/time.jpg) · [Map](docs/map.jpg) · [Stories](docs/stories.jpg) · [Mobile](docs/mobile.jpg) · [Social image](public/social.jpg)

## Run locally

Use Node 22.12+ or Node 24 and npm. Run from this folder. The lockfile, collection snapshot, local fonts and all photographs required at runtime are included. No account, database, Python installation or API service is required for the web app.

```bash
npm ci
npm run dev
```

Open [the development server](http://127.0.0.1:5174). Stop it with Ctrl+C. To serve the production output locally, run the following in another terminal.

```bash
npm run build
npm run preview
```

Open [the production preview](http://127.0.0.1:4174). Serve the site over HTTP. Opening index.html directly from the filesystem will not resolve the routes.

## How the public site works

React, TypeScript, React Router, Framer Motion, Tailwind CSS and Lucide power the interface. Vite bundles the browser app and a build-only renderer. The build pre-renders the homepage, collection, map, timeline, stories, about page, 100 object pages and a custom error document. Each page has route-specific metadata. The initial production homepage uses a small native module for its carousel, header and scroll reveals. React loads for the other routes, where it hydrates static pages or renders URL-specific filters. Gallery layouts load Framer Motion on demand. The only directory needed for hosting is dist/.

The homepage features a detail of [the face of Senwosret III](https://www.metmuseum.org/art/collection/search/544184). The [social preview](public/social.jpg) is a 1200 × 630 composition based on the same image. To regenerate it, run the development server and then run `npm run social` with Playwright Chromium installed. Rebuild after changing the preview.

## Data and editorial policy

The original information modeling project uses SQL Server, 19 normalized business tables, FastAPI and PyODBC. The schema distinguishes custody from ownership, evidence from claims and events from the dates assigned to them. Only the optional 100-object ancient Egypt selection is in this website. The original 60-object academic baseline is outside this selection.

The export matches the real-record flag, the reviewed Met object ID, accession number, official record URL, public-domain indicator, metadata and image digest. Only selected public fields and supported institutional ownership references are exported. No student IDs, local SQL identities, credentials, fictional cases or raw research notes belong in the public artifact. The site displays ownership gaps honestly. A credit, excavation or gallery location by itself cannot establish title.

The snapshot has 35 objects with evidence-supported institutional ownership and 83 with excavation notes. A total of 84 records can be grouped at eight verified Pleiades locations. Geographic markers are representative points for places or regions. They are not individual excavation coordinates. The remaining 16 records are available in the gallery. Historical context uses approximate periods. Catalog labels, including transitional dynasties, are retained and can overlap.

### Optional read-only refresh

Only maintainers recreating the snapshot need the existing academic checkout, its configured Python environment and an accessible SQL Server. The exporter uses SELECT statements only, never starts a server and writes only under this public project. It uses the sibling backend connection helper and reviewed provenance rules without writing Python bytecode to the academic tree. Use an account with SELECT access when available. Do not copy the academic .env into this repository.

```bash
../Museum_Provenance/museum-web/backend/.venv/bin/python -B scripts/export.py
```

Use `--academic /absolute/path/to/Museum_Provenance` with the appropriate interpreter for a different checkout. Review source changes before deployment. The generated src/collection.json and small WebPs live alongside the checked-in large WebPs. A refresh never runs as part of npm install, build or Vercel deployment.

```bash
python3 -m venv .cache/assets
.cache/assets/bin/python -m pip install Pillow==12.1.1
.cache/assets/bin/python scripts/images.py
python3 scripts/map.py
```

The image script checks Met API identity and rights before fetching a missing primary photograph. Existing large WebPs are reused. The largest image side is capped at 2048 pixels. Original resolution varies, and a small source remains small. The map generator uses the public Pleiades CSV and Natural Earth geometry. It projects and simplifies those sources into src/map.json. Both scripts cache external responses under .cache. Generating assets from scratch needs network access.

## Tests

```bash
npm run typecheck
npm run build
node tests/static.mjs
npx playwright install chromium
npm run preview
```

Keep the preview running. From another terminal run the following.

```bash
npm test
npx lighthouse http://127.0.0.1:4174/ --only-categories=performance,accessibility,seo --chrome-flags="--headless" --output=html --output-path=.cache/lighthouse.html
```

Playwright uses the default installed Chromium or CHROME_BIN. Override BASE_URL to test a different local port. The test prevents external requests, checks page errors, renders the gallery and every image, exercises filters, zoom, navigation, keyboard map controls and responsive pages, and updates docs/ screenshots. With the development server on port 5174, run `node tests/dev.mjs` for the tablet navigation check. See [the verification report](docs/verification.md).

## GitHub and Vercel

1. Use this folder as the Git repository root. Include src, public, docs, tests, scripts, package files and build configuration. Exclude .cache, .env files, dist, node_modules and the academic project. Check the staged files before sharing.
2. When publication is approved, connect that repository to Vercel. Use the Vite preset, Node 24, `npm ci`, `npm run build` and output directory `dist`. No database environment variables are needed.
3. Set SITE_URL to the final HTTPS origin for canonical links, the sitemap and absolute LinkedIn preview URLs. The build can also derive the origin from VERCEL_PROJECT_PRODUCTION_URL. Local builds without an origin use relative image URLs and omit the sitemap.
4. After deployment, check a direct artifact URL, /time, /map, an unknown path and /social.jpg. Confirm that the actual public origin is present in the Open Graph tags before sharing on LinkedIn.

No public repository or deployment URL was supplied. Add verified URLs to the About page when available.

## Credits and rights

Public experience and development by Mahmoud Talha. The original academic team comprises Mahmoud Talha Hassan, Youssef Sameh Anwar, Abdelrahman Saeed Aboulhadid, Amr Khaled Mostafa, Soha Sayed Ahmed El Sayed Ahmed Allam and Seif Osama Sobhy.

- Photographs and basic records are from [The Met Open Access](https://www.metmuseum.org/hubs/open-access) under CC0. Each object links to its original catalog record. The story text is original educational commentary with linked sources.
- Chronological context follows [UCL Digital Egypt](https://www.ucl.ac.uk/museums-static/digitalegypt/chronology/index.html). Object dates remain those of The Met.
- Geographic data comes from [Pleiades contributors](https://pleiades.stoa.org/downloads) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) and [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) in the public domain. The map links each selected place to its credited source.
- Cormorant Garamond and DM Sans are served locally through Fontsource. Font licenses are copied to the production directory.
- Design process informed by [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop), CC BY 4.0.
