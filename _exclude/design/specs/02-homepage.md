# Spec 2: homepage (`/`)

**Job:** tell what the project is and get people into Explore Data.
**Pictures:** `mockups/home/` (use `sections-*` for detail). **Copy and drawings:** `reference/home-landing.html`, `reference/home-search-result.html`. **Preview logic:** `reference/home-preview-logic.js`.

## Sections, top to bottom

| # | Section | Component | Links |
| --- | --- | --- | --- |
| 1 | Hero: headline and lead | – | – |
| 2 | Map block: search bar, preview, call-to-action bar, legend | SearchField, Chip, Panel (floating), Button, Legend | `/datavis`, `/datavis#browse` |
| 3 | "Today's products sit on long, tangled supply chains." Three columns | – | – |
| 4 | "What is in the things we use, and where does it all come from?" Two panels, then three principles | Panel inverse + default, Icon | `/datavis`, `/insights` |
| 5 | Latest insights | InsightsSection | articles, `/insights` |
| 6 | Ask AI | AskAIPanel | Ask AI app |
| 7 | "Fuel the mission." with the tree drawing | Button (secondary) "Donate" | `/sponsor` |

Take the copy word for word from the reference file, curly quotes included.

## Layout

| Part | Desktop | Phone (820px and below) |
| --- | --- | --- |
| Hero | Top padding 64px. `h1` left, max 20ch, `clamp(36px, 4.2vw, 60px)`; lead right, 18px, max 46ch, aligned to the bottom; 40px above the map | Top padding 40px; lead under the headline; 24px above the map |
| Map block | 1px `--ink` outline, `--radius-md`, `--stage` ground | Same |
| Search bar | `--panel`, padding 16/20px; field max 560px, "Start with" and chips beside it | Padding 16px; chips wrap below; the button shows a search icon, still named "Trace it" |
| Call-to-action bar | `--panel`, text left, two buttons right, legend below a hairline | Stacked, both buttons full width |
| Section 3 | 104px above. Intro max 62ch. Three columns (min 280px), `--line-strong` rule on top, 96×76 drawing, 24px title | 64px above, one column |
| Section 4 | 72px above. Two panels (min 340px, 24px gap); principles 24px below (min 260px) | 48px above, panels stack 16px apart |
| Sections 5 and 6 | 104px above | 64px above |
| Section 7 | 88px above, centered, max 640px, drawing max 500px | 64px above, Donate full width |

The call-to-action bar never changes, also after a search. The owner decided this twice.

## Map preview

A light SVG drawing, not vis-network. Don't load the network library on the homepage.

### Data

Read `nodes.csv` and `edges.csv` from the same address as Explore Data, separator `;`. Leave out the country rows. The exact shape is at the top of `home-preview-logic.js`.
Draw the landing state without waiting for the data. Load the CSV files after first paint, or when the visitor first uses the search, chips or questions.
The entry count in "Web of Origins maps N entries so far…" comes from the data (all rows that aren't countries, 194 today). Write the number at build time or leave room for it so the line doesn't jump.

### States

| State | What shows |
| --- | --- |
| Landing | Grey placeholder web, eight column heads, floating panel "Trace a substance's pathway" with three questions that open Toothpaste, Crab Sticks and Glucosamine |
| Typing | List under the field, up to 6 matches, names that start with the text first, tier name at the right. A polite live region says "N suggestions available" |
| No match | "Nothing matches yet. Try a shorter word, or search every entry in Explore Data." Live region: "No matching entries" |
| Selected | Real entries and links, dashed ring on the selected one, floating bar "This is only a preview. X connects to N more entries in our database, from its origins to its applications." with "View the full flow" |
| Loading | Not in the mockup. Keep the landing drawing and disable nothing; apply the choice when data arrives |
| Data failed | Not in the mockup. Keep the landing drawing; send search and chips to `/datavis` |

- Enter or "Trace it" picks the first match. Clicking an entry in the preview selects it.
- "View the full flow" goes to `/datavis#node=<id>`, with hidden text "of X in Explore Data".
- N counts every entry reachable upstream or downstream, not counting X.
- Chips: Glucosamine, Corn, Calcium Carbonate (stored as "Calcium Carbonate (CaCO3)"), Climate Change.

### Drawing rules

- Grid 1200×600. Columns at x = 75 + 150 × level; entries between y = 84 and 462, up to 110 apart, centered.
- At most 3 entries per level and 2 links followed per entry, most connected first, then A to Z. "+N more" under an entry counts its hidden links.
- Radius: (level base + min(8, 0.4 × links)) × 1.2, plus 4 when selected. Bases by level: 8, 5, 5, 6, 5, 7, 6, 5.
- Links are curves in the color of the entry they lead to: 2px at 95% next to the selected entry, else 1.3px at 55%, with a small arrowhead.
- Shapes and colors follow EntryMarker. Sustainable entries are green. Dashed outline when an entry has no links on one side.
- Column heads: Product, Contains, Made from, Sourced from, Supplied by, Associated with, Leading to, Resulting in.
- Labels are HTML over the SVG: 13px (14px bold when selected), two lines at most.

### Phone version

- Landing: no web and no column heads. The panel sits in the flow, 16px from the edges; the shape chain is hidden and the arrow stays beside each question, at the right and centered.
- Selected: the web turns vertical, products at the top. Grid 360 wide, 124px per level, only levels that have entries, level name at the left of each row, entries spread evenly.
- The "This is only a preview" bar sits under the web in the flow, its button at the right.

## Accessibility

- SVG role is `img` while empty and `group` once entries can be clicked; each entry has a name like "Show the web of Corn, source".
- The suggestion list is in the page from the start, hidden when empty, and tied to the field with `aria-controls`.
- The placeholder is not the label: keep the hidden `<label>`.
- Drawings in sections 3 and 4 are decorative (`aria-hidden`). The tree has a text description.
