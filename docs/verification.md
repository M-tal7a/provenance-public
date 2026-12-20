# PROVENANCE V2 · 20 December 2026

## Visual review

The initial header rule crossed the sculpture. The spotlight changed without showing its position. Homepage stories repeated the same alignment. The mobile period selector could leave the selected period outside the visible strip. Map labels changed without a transition or a shareable place URL. The photo viewer enlarged from a corner.

The direction keeps the royal portrait and existing typography. A visitor moves from the stone portrait to objects, periods, stories, a close view of beadwork and finally places along the Nile. A fine rule and solar disc recall the museum’s boat emblem. These marks are decorative. All object images come from the original collection.

| Screen | Previous | Current |
| --- | --- | --- |
| Desktop | [Home](before/home.jpg) | [Home](home.jpg) |
| Phone | [Home](before/mobile.jpg) | [Home](mobile.jpg) |
| Collection | [Gallery](before/collection.jpg) | [Gallery](collection.jpg) |
| Khonsu | [Object](before/artifact.jpg) | [Object](artifact.jpg) |
| Periods | [Timeline](before/time.jpg) | [Timeline](time.jpg) |
| Sites | [Map](before/map.jpg) | [Map](map.jpg) |
| Editorial | [Stories](before/stories.jpg) | [Stories](stories.jpg) · [Wah’s collar](craft.jpg) |

## Nine design passes

The review follows [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop), CC BY 4.0.

1. Spacing aligns rules and captions, balances the title against the face and clears the sticky header at anchor targets.
2. Color keeps ivory, charcoal and gold. A neutral shade protects the title while preserving the lighting in the photograph.
3. Icons use the existing Lucide set and accessible labels for zoom, timeline and navigation controls.
4. Copy ties the weaving detail to the catalog materials for Wah’s collar and bracelet. Place links use verified map names.
5. Typography keeps both local fonts. Masked serif lines scale with viewport width and height.
6. Layout alternates story photography and pairs a full-width collar detail with a short reading prompt.
7. Details include an engraved rule, a small solar disc and a subtle stone texture on desktop frames.
8. Visuals reuse the original Met photography. The large image viewer supports centered zoom, reset, mouse drag and native touch scrolling.
9. Motion connects each photo to its caption, shows period progress, highlights map selection and moves retained gallery objects into place. Reduced motion suppresses CSS animations and Framer transitions. The hero uses manual controls without autoplay.

The original measurements remain in the [baseline report](before/verification.md). Testing commands are in the [README](../README.md).

## Production checks

TypeScript, the Vite client and static renderer passed. The static verification examined 110 page documents including the custom 404, 100 original accession numbers and museum URLs, and 200 object image files. The final entry script measured 5.02 kB before compression and 2.20 kB with gzip. The production homepage opens without downloading the React client or the collection JSON. It still uses React to render the page at build time.

[Tablet screenshot](tablet.jpg) · [Browser tests](../tests/smoke.mjs) · [Development server checks](../tests/dev.mjs)

The browser checks exercise the carousel, header, headline mask, scroll reveal, reduced motion, gallery search, sorting, filters, progressive loading, empty results, Khonsu detail, image zoom, reset, Escape and catalog disclosure. They select the nine periods and a dynasty, follow all eight map selections by keyboard, test the Giza gallery link, open all three stories and check credits and missing records. Viewports cover 360, 390, 768, 1024 and 1440 pixels. The separate tablet check on port 5174 opens the third spotlight, returns to the homepage and follows the Giza deep link. The suite uses Chromium and does not cover Safari, Firefox, physical devices or assistive technology.

### Lighthouse mobile

Lighthouse 13.9.1 ran in headless Chromium on the production preview at port 4174 using the default mobile simulation. These are local lab results. No live deployment or field data was used.

| Measure | V1 | V2 final |
| --- | ---: | ---: |
| Performance | 71 | 75 |
| Accessibility | 100 | 100 |
| SEO | 100 | 100 |
| First contentful paint | 0.9 s | 0.8 s |
| Largest contentful paint | 2.6 s | 2.4 s |
| Total blocking time | 1,500 ms | 1,050 ms |
| Cumulative layout shift | 0 | 0 |

The 90 performance target remains unmet. Earlier V2 builds scored 76 and 72. The final audit attributed roughly 1,040 ms to style and layout and 65 ms to script evaluation. The large remaining blocking time warrants profiling on physical mobile hardware. The audit covers the landing page only. [See the selected measurements](lighthouse.json).

The final Playwright run passed with 200 decoded WebPs and zero console errors, exceptions or failed requests. The Lighthouse measurement predates the removal of cross-document view transitions after a Chromium error during reduced-motion testing. Page entrance effects remain.
