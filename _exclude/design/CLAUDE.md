# Web of Origins redesign: instructions for AI agents

This folder is the approved design for weboforigins.com (design decisions may change during development, in such case, update any relevant documents with the new design), ready to be built into the Jekyll site one level up.
It is input for the build, not part of the site. Read this file first, then follow `IMPLEMENTATION-PLAN.md`.

## Read in this order

1. `IMPLEMENTATION-PLAN.md`: phases, target files, checks. **Phase 0 comes before any commit.**
2. `specs/01-global.md`: page shell, theme, header, footer, links, phone rules for every page.
3. The page you are building: `specs/02-homepage.md` or `specs/03-explore-data.md`.
4. `atlas/README.md` before touching the network.
5. `specs/04-open-decisions.md`: things the owner must decide. Ask; do not pick silently.

Look up when needed: `specs/design-system.md` (guidelines), `components/<Name>/README.md` (when to use it),
`components/<Name>/example.html` (markup), `assets/css/tokens.css` in the repo root (values, with contrast notes).

Look at the matching picture in `mockups/` before you build a section and again when you compare. Use the files in the
`sections-*` folders: the full-page images are too tall to read in detail.

## Which source wins

| Question | Source |
| --- | --- |
| Color, type, spacing, radius | `assets/css/tokens.css` |
| Look and states of a button, chip, card, header, footer | `assets/css/components.css` |
| Rules: when to use what, button states, accessibility | `specs/design-system.md` |
| Markup of the header, footer and shared sections | `_includes/woo/`, once built. `components/*/example.html` is the starting point |
| Copy, section order, layout, SVG drawings | `reference/*.html` and `mockups/` |
| Behavior of the network, details panel and Browse | `atlas/atlas.js` |
| Counts, articles, entry names | Live data, never the mockup |

If a mockup and `components.css` differ by a few pixels, use `components.css`. If they differ in a way a visitor would notice, ask.

`reference/*.html` are static snapshots of the mockups with inline styles from the design tool. Take the copy, structure and SVG paths
from them; do not paste the inline styles into the site. They are large, so search them instead of reading them whole.

## One source of truth

The design system lives in this repo, in the files named in the table above. Each fact is written in one of them only.

- **To change a value, style or rule:** edit that one file. If the look of a control changes, update `specs/design-system.md` in the same change.
- **Don't copy** values, state tables or CSS into another spec, README or page stylesheet. Link to the source instead.
- **`css/` in this folder holds only `fonts.css`**, kept so `gallery.html` and `reference/*.html` can show the fonts. Never copy from it into `assets/css/`.
- **The WOO Design System artifact on claude.ai is a read-only mirror.** Never take a value from it that differs from the repo. After changing the design system, tell the owner that the mirror needs a refresh.
- `reference/`, `mockups/` and `atlas/original/` are snapshots from December 2026. They show copy and layout, and can lag behind on states, colors and sizes: type, spacing and controls were made smaller on December 25, 2026.

## Rules from the owner

- **Change only what was asked.** No side effects on other functions, layout or styles. If one can't be avoided, ask first.
- US spelling in site copy. Entry names stay as stored in the data.
- Every page works in light and dark mode, the network included.
- Accessibility and performance come before branding.
- Inform, don't campaign: benefits and trade-offs, no fear messaging.
- Never show "N not linked yet" in the interface.
- The database will grow a lot (100+ links on one entry, hundreds of entries per type). Nothing may depend on today's counts.
- Lime (primary button) is only for Explore Data, search ("Trace it") and Support the project.

## The repo today (checked December 23, 2026, commit 41477a8)

- Jekyll 3.10 through the `github-pages` gem, `theme: minima`, SCSS in `_sass/` compiled by Ruby Sass 3.7 into `assets/main.css`, plain JavaScript in `src/`. Hosted on GitHub Pages behind a Cloudflare Worker.
- No React and no JS build step. Don't add one; the component examples are plain HTML.
- **The header and footer are `_includes/header.html` and `_includes/footer.html`.** `.github/copilot-instructions.md` says they load from `src/header.html`; that is out of date and those files don't exist.
- `index.html`, `pages/datavis.html` and `pages/wooai.html` use `layout: null` and hold a full HTML document each. Other pages use `_layouts/default.html`, `grid.html`, `post.html` or `tags.html`.
- `_site/` and `node_modules/` are committed. Never edit `_site/`.
- Data is CSV with `;` as the separator, served from `https://data.weboforigins.com/nodes.csv`, `edges.csv` and `references.csv`. `data/` holds copies; on December 23, 2026 they matched the CSV files in `atlas/original/`.
- Theme today: `localStorage.theme`, class `light-mode` on `<html>`, dark by default. The new CSS uses `data-theme="light|dark"` on `<html>`.
- `src/script.js` ends with a top-level `particlesJS(...)` call, which throws on pages without that library. Don't load `script.js` on redesigned pages.
- Local preview: `bundle exec jekyll serve --livereload`, then http://127.0.0.1:4000.

## Traps already found

1. **This folder must stay under `_exclude/`.** Jekyll skips folders whose names start with `_`. Anywhere else, Jekyll would copy it, the `github-pages` gem would turn `.md` files without front matter into pages, and the Liquid in `specs/` would break the build.
2. Don't load the old `assets/main.css` on a redesigned page: both style `button`, `h1`, `a` and more.
3. `ArticleCard` measures its own width. Its parent must be a grid or have a set width, or the card collapses to a line.
4. In dark mode an inverse panel is light and its primary button is dark. Add `woo-inverse`; don't set colors by hand.
5. Existing links use `/datavis/#node=<id>` (one is in a published article). `atlas.js` supports this format; keep it.
6. `src/Assets/logo-light.svg` and `logomark_light.svg` are the old purple logos. Use `assets/brand/`.

## When you finish a phase

Check both themes at 1440px and 390px against `mockups/`, tab through the page, check that 390px has no sideways scroll,
and run axe if you can. Say what you checked and what you couldn't. Don't commit or push unless the owner asks.
