# Spec 3: Explore Data (`/datavis`)

**Job:** the map is the product. Find something, see what it connects to, keep going.
**Pictures:** `mockups/explore-data/`. `explore-data-*` is the full page mockup with Corn selected; `atlas-live-*` is the real code running. **Code:** `atlas/`.

## Sections, top to bottom

| # | Section | Source |
| --- | --- | --- |
| 1 | Intro: "Explore Data", "Pick a starting point and follow the links.", one line with live counts | `atlas/atlas.html` |
| 2 | Explorer: search bar, network with tier rail, summary line, legend, details | `atlas/atlas.html` |
| 3 | Browse: "Find an entry by type" | `atlas/atlas.html` |
| 4 | Latest insights | `_includes/woo/insights.html` in `.woo-wrap.woo-sec` |
| 5 | Ask AI | `_includes/woo/ask-ai.html` in `.woo-wrap.woo-sec` |

Page file:

```html
---
layout: woo
title: Data Visualization
description: (keep the current one)
permalink: /datavis
styles: [/assets/css/atlas.css]
scripts: [https://cdnjs.cloudflare.com/ajax/libs/vis-network/9.1.9/standalone/umd/vis-network.min.js, /src/atlas.js]
---
{% include woo/atlas.html %}
<div class="woo-wrap woo-sec">{% include woo/insights.html %}</div>
<section class="woo-wrap woo-sec" id="ask" aria-labelledby="ask-h">{% include woo/ask-ai.html %}</section>
```

The "References" link and the "Last updated" date sit under the legend. They are part of `atlas.html`; the full page mockup doesn't show them, the `atlas-live-*` images do.

## Explorer

| Part | Desktop | Phone |
| --- | --- | --- |
| Frame | 1px `--ink` outline, `--radius-md`, `--stage` ground | Same |
| Search bar | `--panel`, field max 560px, "or start with" and four chips | Padding 16px, chips wrap below, the button keeps its text |
| Network | 720px tall; 600px at 1100px wide and below | At 700px and below: the vertical route, as tall as it needs |
| Tier rail | 150px at the left, one row per level, 6px zone strip | Hidden; each level name sits on its row |
| Map controls | Top right: zoom in and out in one pill, fit, reset | Hidden; clear with the x in the search field |
| Tip | Bottom right, can be dismissed | Hidden |
| Legend | One summary sentence, a hairline, ten markers | Wraps |
| References line | Under the legend: link to `/references` in a new tab, then the date | Same |
| Details | Under the legend, content max 900px, centered | Side padding 16px |

The legend here has ten lines (three separate footprint levels, plus Country). The shorter seven-line legend is for the homepage.

### Selecting an entry

From search, a chip, the network, a row in the details, a suggestion, Browse or a link (`#node=<id>`):

1. The route lights up, everything else fades, and the network moves to fit it in 600ms.
2. The search field shows the name, a matching chip is pressed, and the rail lists the entries on the route.
3. The details open. The page scrolls to the network, never to the details.

Escape, the clear button, the close button, reset or a click on empty space clears the selection.

### Details panel

Top to bottom: back and forward (named after the entry they lead to, hidden when there is nowhere to go) and close; tier; name; "Considered sustainable" if marked; description; sections; "You might also be curious about"; "View the map"; "Ask AI more".

- Sections read as plain verbs: Contains, Made from, Supplied by, Used to make, Linked to, Leads to. Each has a count and can be closed.
- Rows can open to the next level. "Read more" shows only if text is cut (two lines). 25 rows, then "Show all N"; 4 country chips, then "+N more".
- Spacing: 16px above the tier, 4px to the name, 12px to the description, 24px to the first section, 8px between sections, 12px inside rows, 32px above the buttons.
- Suggestions: up to 6, alternating between the entries with the most footprint entries downstream and the most linked ones, skipping the current route and countries.
- The name sticks to the top of the window once it scrolls out of view.

### Loading, empty and error states

| Case | Shows |
| --- | --- |
| Loading | "Loading the network…" in the stage |
| Data failed | "We couldn’t load the entries just now. Please try again in a few minutes." |
| Search without a match | "Nothing matches yet. Try a shorter word, or browse every entry below the map." |
| Browse without a match | "Nothing matches in products yet…" |
| Entry with no links | A dashed note: "Not linked yet." |
| Industry with no concern | A dashed note: a gap in the research, not a clean result |
| Long names | Wrap in the details; hidden in the network where they would overlap |

## Browse

- Tier chips with counts, a filter field, "Sort by" A to Z or Most connected, a letter bar (A to Z only).
- 48 rows, 24 on phones (below 700px), then "Show N more" with the last rows fading. Focus moves to the first new row.
- Three columns, then two, then one, by available width. Rows are 44px.
- The mockup shows 60 products to demonstrate paging. The data has 37 today, so no button appears yet.

## Phone rules for this page

- Everything in "Phone rules for every page" (`specs/01-global.md`) applies.
- There is no approved phone mockup for this page. `atlas-live-*-phone-*.png` shows the real code. For the header, footer, Insights and Ask AI, copy the homepage phone images.
- **Nothing selected:** the panel "Trace a substance's pathway" with the same three questions as the homepage, in place of the network.
- **Something selected:** the route from products down to impacts. At most 3 entries per level and 2 links followed per entry, most connected first. "+N more" counts what is left out, and a line below points to the details, which list every direct link.
- **A country selected:** its entries by level, without lines, because it links to each one directly.
- Tapping an entry selects it and redraws the route. Each entry is a real button, so keyboard and screen readers work here.
- The wide network keeps running out of sight and comes back above 700px, for example when the phone is turned.
- Later, if speed on phones matters: skip loading vis-network (about 600 KB) at 700px and below.
- The old `src/vis-script.js` (from line 965) has a tap and zoom fix for iOS 16 and older. Check whether the new Atlas needs it before dropping it.

## Accessibility

- On wide screens the network is a canvas, so screen readers can't read it. Search and Browse are the keyboard and screen reader route to every entry; keep both complete.
- Results, summary line and details are polite live regions. The details region is large: check with NVDA and VoiceOver that it isn't read out in full on every selection.
- An automated axe check on a test page with the header, Atlas, Insights, Ask AI and footer found no problems in light mode at 1440px and 390px. A real screen reader and 200% zoom are still to be tested.
