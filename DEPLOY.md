# Deploy notes (OSCILLA)

Static site, no build step. Two targets have been used for this project family.

## Cloudflare Pages (production)

1. Zip the site root so `index.html` sits at the zip root.
2. Cloudflare dashboard, Workers and Pages, create a Pages project, direct upload.
3. After deploy, verify by fetching `assets/css/main.css?v=1.0.1` from the live
   URL and comparing its hash to the local file. Pages serves CSS with
   long-lived cache headers, so the `?v=` version query is the freshness
   mechanism: bump it in every HTML file whenever CSS or JS changes.

## Known pitfalls (learned on the Larkspur build)

- A Pages `_worker.js` in advanced mode must export `fetch` as a default
  export. The `functions/` convention exports fail silently with a 503 on
  every route. This build ships no worker at all, which is the point.
- Two consecutive deploys of the same zip can serve stale assets; a fresh
  session and a version bump resolve it. Always verify the versioned asset
  URL before calling a deploy done.

## Files that bake in the hostname

`robots.txt`, `sitemap.xml`, `llms.txt`, and the canonical plus Open Graph
tags in every HTML file. The canonical host here is `oscilla-5oi.pages.dev`.

## Post-deploy checklist

- [ ] Fetch the versioned CSS URL, compare hash
- [ ] Load the index in a browser, confirm the scope canvas animates
- [ ] Load a lab article, confirm the TOC renders
- [ ] Check one FAQ deep link (`support.html#faq-faith`)
- [ ] Check the catalog filter deep link (`modules.html?f=voice`)
- [ ] Confirm `robots.txt` and `sitemap.xml` resolve on the live host
