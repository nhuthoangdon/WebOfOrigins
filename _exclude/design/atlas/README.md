# Atlas: the network on Explore Data

| File | Use |
| --- | --- |
| `atlas.html` | Intro, explorer and Browse. Becomes `_includes/woo/atlas.html` |
| `atlas.css` | Styles, all scoped to `.woo-atlas`. Load after `components.css` |
| `atlas.js` | Everything else, no build step. Load after vis-network |
| `original/` | The approved single-file version with its data. Read only, for comparison |

Needs vis-network 9.1.9, **standalone** build:
`https://cdnjs.cloudflare.com/ajax/libs/vis-network/9.1.9/standalone/umd/vis-network.min.js`.
It doesn't need Papa Parse, jQuery or the vis-network stylesheet.

## What differs from the original

The split version was compared with the original in a browser, screenshot by screenshot: 1440, 760 and 390px, light and dark, nothing selected and Corn selected. They match, apart from the two additions (9 and 10). The changes:

1. Tokens and shared components, button states included, come from `assets/css/`; the Ask AI band is a shared include.
2. The CSS is scoped with `:where(.woo-atlas)`, so it can't affect the rest of the site.
3. Data addresses are in `data-nodes` and `data-edges` on `#atlas`.
4. `#node=<id>` opens an entry, as on the old page. Old country ids work too.
5. It no longer reads its own saved theme; it follows `data-theme` on `<html>`.
6. Relative flag paths in the data (`src/Assets/eu_flag.svg`) become root-relative, so they also work at `/datavis/`.
7. `[hidden]` is forced to hide. The artifact viewer did that silently; without it the loading text never goes away.
8. The error message no longer tells visitors where to put CSV files.
9. At 700px and below, `phoneRoute()` draws the selected route top to bottom in `#vroute` and the wide network is hidden. Tested with every entry and country at 390 and 320px: no overlaps and no sideways scroll.
10. A line under the legend holds the References link and the "Last updated" date.

## The "Last updated" date

The old page had it typed in by hand. Now it is the newer `Last-Modified` date of the two CSV files, so it updates itself when you upload new data.
If the server doesn't send that header the date stays hidden. **Check this in Phase 3:** open the page and look for the date. If it's missing, ask the owner whether to add the header at `data.weboforigins.com` or type the date into `<span id="updated">`.

## Local data

The page reads `https://data.weboforigins.com/`. If that address refuses requests from `127.0.0.1`, set `data-nodes="/data/nodes.csv"` and `data-edges="/data/edges.csv"` while testing, then change them back.

## Data

`nodes.csv`: `id; label; type; title; shape; image; is_sustainable`. `edges.csv`: `from_node; to_node; label; title; roleCount; is_same_level`.

- Types, top to bottom: `Item`, `Composition`, `Source`, `rawMaterial`, `Industry`, `Concern`, `Consequence`, `Impact`. Countries come as `iCountry`, `icCountry`, `smCountry` and are merged by name.
- `title` is the description; numbers in brackets at its end are reference ids.
- Today: 194 entries, 41 countries, 562 links. An unknown type is not handled and would break the page.

## Keep this behavior

- Positions are computed from the data; physics is off. Same-level links, country links and sustainable marking are always on, with no switches.
- Circle = product, hexagon = ingredient, square = source and raw material, downward triangle = industry, diamond = concern, consequence, impact. Dashed outline = linked on one side only, or not at all.
- Hovering an entry names up to four direct links and "N more". No tooltips on links.
- Node size grows with the number of links, capped at about 115.
- Names that don't fit are hidden, most connected kept first (`fitLabels()`).

## Known issues

- Names are measured before the web font may have loaded. If they overlap on a first visit, call `render()` on `document.fonts.ready`.
- Recheck spacing when a level grows well past 40 entries.
- Full test steps: `notes/atlas-test-notes.md`.
