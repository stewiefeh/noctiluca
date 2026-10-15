# OSCILLA site changelog

All notable changes to the site itself. The in-universe firmware changelog
lives at changelog.html and is fiction.

## 1.0.1 - 2026-10-14

Canonical hostname corrected to the live deployment (oscilla-5oi.pages.dev) after first deploy; asset links bumped to v=1.0.1.

## 1.0.0 - 2026-10-14

### Added
- 27 pages: home, catalog, two product pages, technology, batches, lab index,
  six lab articles, recipes, changelog, docs, dealers, warranty, support,
  about, careers, press, styleguide, glossary, privacy, terms, contact, 404
- Design system in assets/css/main.css: OKLCH palette, fluid type, token
  spacing, blueprint hairlines, phosphor amber + signal cyan accents
- Interactive oscilloscope canvas engine (assets/js/scope.js) with six
  waveforms, pointer and keyboard control, reduced-motion static frames
- Rack explorer, component inspector, variant selector, catalog filter with
  URL state, FAQ deep links, article TOC builder, count-up stats
- Self-hosted Space Grotesk + JetBrains Mono variable fonts
- SEO layer: JSON-LD, OG tags, canonicals, robots.txt, sitemap.xml, llms.txt
- README, DEPLOY notes, LICENSE, humans.txt

### Decisions
- No frameworks, no build step, no third-party requests of any kind
- No _worker.js: the Larkspur build's advanced-mode worker lesson, applied
  by removing the failure mode entirely
- Versioned asset URLs (?v=1.0.1) on every HTML reference
