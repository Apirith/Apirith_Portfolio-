# Working instructions

Personal portfolio for Apirith Sothea. Static site, deployed to Netlify from this folder.

Read `DESIGN-SYSTEM.md` before changing anything visual, and `SITE-STRUCTURE.md` before adding a page. `README.md` covers the stack. This file is the short version plus the rules that must not regress.

## Stack

Hand-written HTML, CSS and vanilla JS across five pages sharing `styles.css` and `script.js`. No build step, no framework, no bundler, no TypeScript, no CMS, no package.json. The only dependencies are Google Fonts (CDN) and `model-viewer` 3.5.0, self-hosted at `assets/vendor/model-viewer-3.5.0.min.js` and loaded in the `<head>` of `solidworks.html`. It was moved off the jsDelivr CDN because a blocked or failed CDN request left the 3D viewer collapsed. Don't add libraries. If a change seems to need one, say so and ask before installing anything.

## Rules that must hold

An accessibility pass fixed all of these. Don't undo them.

1. **Accent text uses `--accent-text` (`#733608`), never `--accent` (`#b8651f`).** The bright orange is for marks only. Body text and list items use `--text`; `--muted` is for captions and metadata. Every text pairing clears 7:1 in both appearances; compute any new one, don't eyeball it.
2. **Every interactive element is at least 44px tall.** Nav links, footer links and `.button` already are.
3. **The global `:focus-visible` ring stays.** Never write `outline: none`.
4. **No state is signalled by color alone.** The current nav item carries `aria-current="page"`, a weight change and an underline bar.
5. **Technical images use `object-fit: contain`.** Never `cover` — it crops the drawing.
6. **Reduce Motion is respected.** `script.js` strips `auto-rotate` from `model-viewer`; the media query kills transitions and hover transforms. New animation gets the same treatment.
7. **`model-viewer` keeps `touch-action="pan-y"`**, or phones can't scroll past it.
8. **No `href="#"`.** Use a `.status-chip` ("Coming soon") until a real URL exists.
9. **Every page keeps** the skip link, `id="main"` on `<main>`, the favicon, and the `<noscript>` block that un-hides `.reveal`.
10. **No `localStorage`, `sessionStorage` or IndexedDB** anywhere.
11. **Colors come from `:root` tokens.** No hex values in rules.
12. **Header nav is identical across all six pages.** Change one, change all of them.

## How to work here

Prefer an existing class to a new one; prefer a token to a value. When new CSS is genuinely needed, put it in the section of `styles.css` where it belongs rather than appending to the bottom.

Copy is first person and plain. Button labels are verbs that say what happens — "See the CAD work", not "Explore". A link that opens a new tab says so in its label. Sentence case for headings.

Never describe unfinished work as finished. A missing export gets a pending state and plain words, not a placeholder graphic dressed up to look like the real thing. This matters most on the CAD page, where the subject is real drawings.

Before pushing, run the checklist at the end of `DESIGN-SYSTEM.md`: check 390px and 1280px, tab through for focus, confirm no horizontal scroll.

## Current state

Working: all five pages, shared nav and footer, the pixel-art temple on Home (`temple-scene.js`, `temple.js`), the 3D smartwatch viewer on CAD, three real drawing sheets on the CAD page, the accessibility floor described above, and dark mode (`prefers-color-scheme`, no in-app toggle — see `DESIGN-SYSTEM.md § 2`).

Gaps, in priority order — `NEXT-STEPS.md` has the full list:

1. **Contact is on About only** (Home keeps a one-line role statement): email, LinkedIn and a résumé PDF (`assets/resume/`, built from `apirith-sothea-resume.tex`; the public copy leaves out phone and location). No site-wide footer yet.
2. **`assets/cad/fallout-smartwatch/drawing.pdf` is a 637-byte placeholder**, so the CAD page's main button leads nowhere.
3. **Two sheets were never exported** — "Combined components" and "Power button + screen" show a pending state.
4. **The three sheet PNGs are 640×480**, pulled from thumbnails inside the `.SLDDRW`. They need 300 DPI re-exports over the same filenames.
5. **Smartwatch units unconfirmed** — the CAD page says mm.
6. **Music page has no tracks**, so it's out of the nav. The home page's Music gate shows a barricade and links to the page. Put it back in all five navs when tracks land.
7. **No player or visit numbers on the Games page**, and no demos or screenshots for the AI projects.
8. **`model.glb` is a remodel, not a SolidWorks export.** It's the case rebuilt around the real board, battery and knob encoder, with the hardware as simple stand-ins and schematic wiring. It carries a baked `Explode` animation that the "Pull it apart" slider on the CAD page scrubs (`script.js`). `exploded-view.mp4` is the matching video.

The exploded view is a slider under the 3D viewer, not scroll-linked. Making it scroll-driven is still open.

## Asking before assuming

Some of these gaps need information only Apirith has: what contact details to publish, which units the drawings use, which tracks to feature. Don't invent those. Ask, or leave a pending state and say what's needed.
