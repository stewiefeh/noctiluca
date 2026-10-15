# OSCILLA design notes

Why this site looks the way it does, written down so the next build does not
accidentally rhyme with it.

## The brief

The previous build (Larkspur) was warm, editorial, cream-paper, fine-dining.
This build takes the opposite pole on every axis: black instead of cream,
monospace instead of serif display, hairline grids instead of generous
whitespace, phosphor amber and signal cyan instead of terracotta and sage.
Same pipeline, no shared styles, no shared typography, no shared layout
logic. One archetype per build is the standing rule; this one is
engineered/technical.

## The identity in one paragraph

A fictional modular synthesizer company that publishes its measurements. The
design language is a laboratory notebook that learned to move: blueprint
hairlines, monospace annotations, batch numbers, certificates, tolerance
stacks. Everything the company claims is shown next to the number that backs
it. The two accents are semantic, not decorative: amber means "act," cyan
means "measure."

## Signature moves

- The live oscilloscope hero: a canvas waveform you can bend with a pointer
  or a keyboard, wired to the brand promise of published measurements
- The rack explorer: a listbox that drives a detail panel, keyboard-complete
- The component inspector: five parts of a module, one at a time
- Certificates and batch sheets as a repeating visual motif across pages
- An outlined footer wordmark, hairline ticker, and a rail that reports
  scroll progress and a live clock

## What was deliberately left out

No glassmorphism anywhere, no WebGL, no cursor blob, no gradient mesh, no
image loading at all: every visual is type, SVG, or canvas. The constraint is
the point. The heaviness you feel on this site is typography, not assets,
which is why it loads like a text file and animates like a native app.

## The copy system

The house styleguide page is real policy inside the fiction: every number
traceable, no em dashes, corrections published in place. The changelog is a
receipt, the glossary carries corrections, and three lab articles contain
published corrections of their own earlier drafts. A site about precision
that never admits error is advertising.

## Type and motion

- Space Grotesk variable carries display and body; JetBrains Mono carries
  labels, data, metadata, and UI chrome. One sans workhorse, one mono
  speaker. Body sizes stay 17px-plus; measures stay 60 to 75 characters.
- Motion tiers: micro-interactions 100 to 300ms, transform and opacity only.
  Entrance staggers via IntersectionObserver with a CSS scroll-driven
  fallback path. View Transitions cross pages where supported.
- The oscilloscope is the only continuous animation on the site, and it
  yields to `prefers-reduced-motion` with a static frame.

## Mobile

The blueprint grid reflows: the 12-column engineering grids collapse to one
column, the rack explorer becomes a stacked list with the detail panel below,
the rail hides below 60rem, and the ticker keeps running because it is cheap.
Nothing was removed on mobile; it was reflowed.

## QA checklist per build

1. Anchor sweep: every internal href resolves, every hash target exists
2. JS-off pass: content complete, FAQ open, no dead controls
3. Keyboard pass: skip link, listbox arrows, scope arrows, visible focus
4. Reduced-motion pass: static frames, instant reveals
5. Copy pass: no em dashes, every number carries a source or a batch
6. Visual pass: rendered pages inspected, not assumed
