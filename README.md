# OSCILLA

A fictional modular synthesizer instrument company, built as a portfolio
demonstration website. Every product, person, measurement, quote, address, and
company fact on this site is invented. OSCILLA does not exist and never has.

The site is the second half of a deliberate pair: the first build (Larkspur)
exercises a warm, editorial, fine-dining design language, and this one exercises
the opposite pole, an engineered, technical, blueprint-dark identity. Same
pipeline, no shared styles, no shared typography.

## What this is

- 27 static HTML pages (18 top-level pages, 6 lab articles, the 404, the sitemap data)
- Hand-written HTML, CSS, and JavaScript. No frameworks, no build step, no bundler
- Two self-hosted variable fonts: Space Grotesk (display/body) and JetBrains Mono (labels, data, UI chrome)
- Two accents only: phosphor amber for action, signal cyan for data
- Real canvas visualizations: an interactive oscilloscope on the index and a
  lissajous scope on the TESSERA page, both written from scratch
- Dark-first blueprint aesthetic: hairline grids, technical annotations,
  monospace metadata, outlined wordmark footer

## Design system

The palette is defined once, in OKLCH, at the top of `assets/css/main.css`:

- `--bg-0` / `--bg-1`: two blacks, separated just enough to read as layers
- `--ink` / `--ink-mid` / `--ink-dim`: three text tiers
- `--amber`: the action accent, used for CTAs, highlights, and the active state
- `--cyan`: the data accent, used for live values, links, and scope traces
- `--line` / `--line-dim`: the hairline rules that carry the blueprint feel

Type scale is fluid via `clamp()`; spacing is a token scale (`--s-1` through
`--s-8`); radii are 2px because this design does not believe in rounded
corners. Motion honors `prefers-reduced-motion` everywhere: entrance reveals
collapse to instant, the ticker and scope freeze to static frames, and every
transition token drops to 1ms.

## Accessibility and performance

- Skip link, landmarks, keyboard-complete navigation (rack explorer is a real listbox with arrow keys)
- The oscilloscope canvas is focusable and controllable by keyboard, not just pointer
- No third-party scripts, no analytics, no cookies, nothing external except nothing at all: fonts are self-hosted
- All content reads with JavaScript disabled; JS only enhances
- CSS scroll-driven animations ship behind `@supports` with an IntersectionObserver fallback
- View Transitions used for cross-page motion where supported, silently absent where not

## The copy

Every page follows the house styleguide (`styleguide.html`): measurements over
adjectives, no em dashes, corrections published where the mistake was made, and
no sentence that would not survive contact with the fictional measurement it
cites. The changelog is written as a receipt on purpose. The glossary, the lab
notes, and the changelog all carry live correction notes, because a site about
precision that never admits an error is advertising, not documentation.

## File map

    index.html            home: scope hero, rack explorer, engineering bento
    modules.html          catalog: 8 modules, filter, comparison table, buying guide
    helios-8.html         flagship product page: specs, signal path, variants, batch sheet
    tessera.html          second product page: digital core, lissajous scope
    technology.html       engineering: component inspector, tolerances, QC, calibration
    batch.html            the batch system: history, reasons, reservation policy
    lab.html              lab notes index
    lab-*.html            six articles (drift, firmware, quartz, solder, tolerance, thermal)
    recipes.html          patch recipes as starting points
    changelog.html        firmware releases written as receipts
    docs.html             quick start and power guide
    dealers.html          dealer network
    warranty.html         the warranty in plain language
    support.html          firmware matrix, FAQ, troubleshooting
    about.html            company, timeline, team, facilities
    careers.html          open roles
    press.html            press kit
    styleguide.html       house writing rules
    glossary.html         plain-language definitions
    privacy.html          what the site collects (almost nothing)
    terms.html            terms of sale and use
    contact.html          studio addresses, form
    404.html              not-found page
    assets/css/main.css   the entire design system
    assets/js/main.js     all interactions
    assets/js/scope.js    the oscilloscope engine
    assets/fonts/         Space Grotesk + JetBrains Mono variable WOFF2s
    robots.txt, sitemap.xml, llms.txt, humans.txt

## Deployment

Static hosting, no build step. The production target is Cloudflare Pages:

1. Zip the site root (index.html at the zip root, not inside a subfolder)
2. Cloudflare dashboard, Workers and Pages, create a Pages project, direct upload
3. Deploy, then verify by fetching the live URL of a versioned asset
   (`assets/css/main.css?v=1.0.1`) and comparing its hash against the local file

The canonical hostname (`oscilla-5oi.pages.dev`) is baked into every page's
canonical tag, Open Graph tags, `robots.txt`, and `sitemap.xml`. Change it in
those five places if you deploy under a different name.

## License and attribution

The design and code in this repository were written for a portfolio
demonstration. The fictional company, its products, and its people may be
referenced freely; please do not present the site as a real company's website.

Built by hand, by an AI assistant and a human who kept asking for more.

## Verification checklist (run before every handoff)

- [ ] Every internal link resolves; anchors included
- [ ] Every page: header nav, mobile nav, rail, footer all present
- [ ] Keyboard-only pass on the index: skip link, rack explorer arrows, scope arrows
- [ ] `prefers-reduced-motion` pass: ticker static, scope static, reveals instant
- [ ] With JS disabled: all content readable, FAQ all open, filter still visible as links
- [ ] Version query matches across HTML files
- [ ] No em dashes in any copy (house rule; grep for them)
- [ ] `robots.txt`, `sitemap.xml`, `llms.txt` all fetch on the live host
