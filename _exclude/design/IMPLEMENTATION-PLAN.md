# Implementation plan

Work in order. One phase per branch or review. Each phase leaves the live site working.
Paths starting with `_exclude/design/` are in this folder; the others are in the repo root.

## Phase 0: make the repo ready (do this before any commit)

1. In `_config.yml`, add these to the existing `exclude:` list and change nothing else:

   ```yaml
     - CLAUDE.md
     - AGENTS.md
   ```

2. Create `CLAUDE.md` in the repo root (ask first if one exists by then):

   ```markdown
   # Web of Origins

   Jekyll site (github-pages gem) for weboforigins.com. A redesign is in progress.

   Before any work on layout, styles, the homepage, the header or footer, or the data visualization, follow the design handoff:

   @_exclude/design/CLAUDE.md

   - Make only the change that was asked. If it would affect anything else, ask first.
   - Never edit `_site/`; it is build output.
   ```

3. Run `bundle exec jekyll build -d _build_check`, confirm that `_build_check/design` does not exist, then delete `_build_check`.

**Done when:** the build has no `design` folder and nothing else in the output changed.

## Phase 1: foundation and page shell

| Copy from | To |
| --- | --- |
| `_exclude/design/assets/fonts/*` | `assets/fonts/` |
| `_exclude/design/assets/brand/*` | `assets/brand/` |
| `_exclude/design/css/fonts.css` | `assets/css/fonts.css` (change `../assets/fonts/` to `/assets/fonts/`) |
| `_exclude/design/css/tokens.css`, `components.css`, `site.css` | `assets/css/` |
| `_exclude/design/components/theme-boot.html` | `_includes/woo/theme-boot.html` |
| `_exclude/design/components/SiteHeader/jekyll-include.html` | `_includes/woo/header.html` |
| `_exclude/design/components/SiteFooter/example.html` | `_includes/woo/footer.html` (year: `{{ 'now' | date: '%Y' }}`) |
| `_exclude/design/components/InsightsSection/jekyll-include.html` | `_includes/woo/insights.html` |
| `_exclude/design/components/AskAIPanel/example.html` | `_includes/woo/ask-ai.html` |
| `_exclude/design/components/site.js` | `src/site.js` |

Then create `_includes/woo/head.html` and `_layouts/woo.html` from `specs/01-global.md`. Keep every old file: pages not yet redesigned still use them.
Serve the new files as plain CSS. They don't need to go through `assets/main.scss`.

**Done when:** a scratch page with `layout: woo` shows the header and footer in both themes at 1440px and 390px, the theme survives a reload with no flash, the phone menu opens, closes with Escape and returns focus, and the old pages look unchanged. Delete the scratch page.

## Phase 2: homepage

Rebuild `index.html` with `layout: woo` from `specs/02-homepage.md`. Suggested split: `_includes/woo/home-*.html` for the sections,
`assets/css/home.css` for the few homepage-only rules, `src/home-preview.js` for the map preview.

**Remove Turnstile** (owner decided, December 23, 2026): leave out the `cf-turnstile` block and the `turnstileCallback` script from `index.html`. The new `woo/head.html` doesn't load its script either. Don't touch the Cloudflare Worker; it does other things.

Order: static sections first, then the preview in its landing state, then search and the result state, then the vertical phone version.

**Done when:** it matches `mockups/home/`, the entry count comes from the data, and "View the full flow" opens the same entry in Explore Data.

## Phase 3: Explore Data

Rebuild `pages/datavis.html` with `layout: woo`, `permalink: /datavis` unchanged, from `specs/03-explore-data.md` and `atlas/README.md`.

| Copy from | To |
| --- | --- |
| `_exclude/design/atlas/atlas.html` | `_includes/woo/atlas.html` |
| `_exclude/design/atlas/atlas.css` | `assets/css/atlas.css` |
| `_exclude/design/atlas/atlas.js` | `src/atlas.js` |

**Done when:** it matches `mockups/explore-data/`, `/datavis#node=comp_1` and `/datavis/#node=comp_1` both open Glucosamine, the checks in `notes/atlas-test-notes.md` are done on real browsers, phones show the vertical route instead of the wide network, and "References" and "Last updated" appear under the legend. If the date is missing, see `atlas/README.md`.

## Phase 4: the other pages (not designed yet)

About, Insights, article, Support, Glossary, References and legal pages have guidelines in `specs/design-system.md` but no mockups.
Ask the owner before designing them. Until then they keep the old look.

## Phase 5: clean up, only when every page has moved

Remove the old header, footer, `_sass/`, `src/script.js`, `src/vis-script.js`, particles, jQuery, Font Awesome and the Turnstile script in `_includes/head.html`, after searching for remaining uses.
Update `.github/copilot-instructions.md`.
