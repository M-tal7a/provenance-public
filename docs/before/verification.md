# PROVENANCE verification · 20 December 2026

The public build was tested on the local production preview using Chromium and Playwright. The site serves photographs, fonts, map geometry and collection data locally. External museum and research links remain available to visitors who choose to follow them.

## Data and build checks

- The read-only SQL export matched 100 unique real objects against the reviewed Egyptian seed, including accession numbers, official URLs, rights flags and image hashes. The export returned 104 timeline entries and 35 objects with supported institutional ownership. The records do not establish complete chains of title.
- The map groups 84 objects under eight documented place names. Sixteen objects stay off the map. Locations are representative points from [Pleiades](https://pleiades.stoa.org/downloads).
- TypeScript, the Vite client build and the static renderer passed. The static test checked 110 HTML documents including the custom error page, 100 accession and source matches, Open Graph images, 200 WebPs and exclusion of known database and synthetic identifiers.
- Browser checks covered the homepage, navigation, progressive loading, all four combined gallery filters, sorting, no matches, accession search, the Khonsu record, zoom and Escape. All nine historical periods, dynasty selection, eight keyboard-selectable map locations, a Giza gallery link, three story pages, team credits and the missing-record view were exercised.
- The desktop viewport was 1440 × 900. Reduced-motion checks covered 360, 390, 768 and 1024 pixels wide, including mobile navigation. Chromium decoded both image sizes for each of the 100 objects. The test recorded no console errors, page exceptions or failed requests. External requests were blocked during testing.

## Design review

The starting academic interface was organized around database tasks. The visitor experience opens with the face of Senwosret III and follows objects through place, time and evidence. The solar boat mark and the shared photograph connect the site with its social preview.

The nine passes follow [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop).

| Pass | Applied decision |
| --- | --- |
| Spacing | Give photographs a consistent margin and keep captions near their objects. |
| Color | Use warm ivory text, obsidian backgrounds and gold accents. Keep captions readable during reveals. |
| Icons | Pair Lucide controls with explicit accessible names. Reserve the boat emblem for identity. |
| Copy | Use museum terms, state uncertainty and separate period context from evidence. |
| Typography | Use Cormorant Garamond for editorial headings and DM Sans for controls and records. |
| Layout | Balance the portrait against the title, then alternate gallery grids and split editorial views. |
| Details | Support focus by keyboard, Escape in the viewer and shareable filter URLs. |
| Visuals | Use actual Met photographs, local WebPs and attributed geographic features. |
| Motion | Limit movement to short entrances, scrolling and interaction feedback. Respect reduced motion. |

[Home](home.jpg) · [Collection](collection.jpg) · [Artifact](artifact.jpg) · [Time](time.jpg) · [Map](map.jpg) · [Stories](stories.jpg) · [Mobile](mobile.jpg) · [Social preview](../public/social.jpg)

## Lighthouse

Lighthouse 13.9.1 audited the homepage in headless Chromium on the local production preview with mobile simulation. Pre-rendering, a smaller mobile hero and the caption contrast change brought the final scores to 71 performance, 100 accessibility and 100 SEO. The first performance run scored 50.

| Metric | Final run |
| --- | ---: |
| First contentful paint | 0.9 s |
| Largest contentful paint | 2.6 s |
| Cumulative layout shift | 0 |
| Total blocking time | 1,500 ms |

Main-thread work, including layout and script evaluation, remains a performance concern. The measurements reflect this host and simulated mobile conditions. They do not measure field performance. Automated checks cannot establish complete accessibility. Safari, Firefox, physical mobile devices, production CDN routing and LinkedIn preview ingestion remain unverified. No external deployment was made.

See [the README](../README.md) for repeatable commands and deployment settings.
