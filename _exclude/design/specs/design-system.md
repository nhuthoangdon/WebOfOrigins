# Web of Origins design system: guidelines

> **Source of truth.** These guidelines live in `_exclude/design/specs/design-system.md` in the WebOfOrigins repo. Token values and contrast notes are in `assets/css/tokens.css`, component styles in `assets/css/components.css`, component notes in `_exclude/design/components/<Name>/README.md`. The WOO Design System artifact on claude.ai is a read-only mirror: change the repo first, then refresh the mirror. "Props" in the component notes map to the CSS classes shown in each component's `example.html`.

Web of Origins (weboforigins.com) is an open, educational map of how products, ingredients, raw materials and industries connect, and of the environmental impacts associated with making them. This system is taken from the finalized round 5 homepage (light, dark and phone) and is the reference for redesigning the rest of the site: About, Explore Data, Insights, Ask AI, Support, and every page to come.

It is deliberately light: tokens for both themes, one type scale, a spacing and radius scale, fourteen components and the logo files. Anything not covered here should be built from these parts before new ones are added.

## Principles

1. **The map is the product.** Every page leads toward tracing something in Explore Data. The data visualization gets the most visual weight; the chrome around it stays quiet.
2. **Inform, don't campaign.** We set out the benefits and the trade-offs and let people decide. No fear messaging, no "switch to this instead".
3. **Accessibility and performance before branding.** When a brand choice and a WCAG requirement conflict, the requirement wins.
4. **One meaning per signal.** Lime (`brand`, the filled primary button) means "go to Explore Data, search, or support the project", nothing else. Shape means tier. Dashed means "not linked yet". Don't reuse a signal for decoration.

## Voice and copy

- **Plain and neutral.** Describe what something is or does. "Ask AI answers questions in plain language", not "Unlock the power of AI".
- **US spelling** for an international audience (color, analyze, fertilizer). Entry names from the database keep their stored spelling until the data is cleaned.
- **Sentence case** for headings, buttons and labels. Article titles keep the author's casing.
- **Curly quotes and apostrophes** in display copy (’ “ ”).
- **Buttons are short and say where they go:** a verb plus the destination, in as few words as stay clear out of context: "Explore Data", "Read Insights", "Donate", "Trace it", "Browse all entries". A section name used as a button label (Explore Data, Insights) matches the header nav exactly. Don't shorten past clarity: "Browse all" on its own fails ("all what?"). No "Learn more", "Click here" or "Submit".
- **One name per thing, everywhere:** Explore Data (the map), Insights (articles), Ask AI (beta), About, Support the project. Data items are *entries*; their levels are *tiers*.
- **Numbers come from the data.** Counts like "maps 194 entries so far" are computed from the live database, never typed by hand: the database is growing.
- **Empty and error states point to a next step:** "Nothing matches yet. Try a shorter word, or search every entry in Explore Data."

## Color

Two themes, `light` (first, the fallback) and `dark`, and every page offers both, including the data visualization. Use the tokens; never raw hex. Both themes are cool. Light mode sits on a lavender-blue white (`bg`, #EDEEF7), with `panel` (#F4F5FB) and a pure-white `stage` stepping up from it so the page, raised panels and the map read as three layers. Dark mode sets a lavender-grey off-white text (`ink`, #E3E5EE) and a cool grey secondary text (`ink-muted`, #A0A3B2) on a blue-black ground (`bg`, #101118). Every neutral, light or dark, shares that blue-violet cast; don't bring back warm greys or creams.

| Role | Tokens | Rule |
| --- | --- | --- |
| Grounds | `bg`, `panel`, `stage` | `bg` for the page, `panel` for raised surfaces, `stage` behind the network and inside the search field. |
| Text | `ink`, `ink-muted` | `ink-muted` for descriptions and meta; it passes 6:1 on all three grounds in both themes. |
| Lines | `line`, `line-strong`, `edge` | `line` is decorative (dividers). `line-strong` is a heavier decorative rule for the top of grouped rows that carry a heading (the homepage trust rows). `edge` (6:1) outlines every control that has no fill. |
| Brand | `brand`, `brand-ink`, `brand-edge` | Lime is a **fill** for primary buttons only, always with `brand-ink` text and a `brand-edge` outline (ink in light mode, so the button keeps a 15:1 edge where lime alone is 1.3:1). |
| Links and focus | `accent`, `focus` | Brand green (light) or lime (dark). Focus ring: 2px solid `focus`, 3px offset, on every interactive element. Quiet links (`woo-link-quiet`: `ink-muted` text, `line-strong` underline, `ink` on hover) are for small in-content actions such as "Read more" and "Show all"; they stay underlined so they read as clickable. |
| Inverse panels | `inverse-*` | One inverted panel per screen for the main destination. Add the `woo-inverse` class and every token inside flips. In dark mode the panel is the cool off-white `ink`, and its primary button turns dark with lime text (`inverse-brand`, `inverse-brand-ink`). |
| Chat illustrations | `bubble` | The user's question in Ask AI examples: a neutral fill with `ink` text. Never a button color. |
| Data | `node-*`, `tier-*-text` | See Entry encoding. |

### Entry encoding

The map, the Atlas, Ask AI answers and every illustration use one code. **Shape carries the tier**, color reinforces it, so the code still works in grayscale and for colorblind readers:

- Circle `node-product`: products
- Hexagon `node-ingredient`: ingredients (blue, lighter than industry so the two differ for colorblind readers)
- Square `node-source`: sources and raw materials (teal)
- Downward triangle `node-industry`: industries (violet; deep indigo in light mode)
- Diamond `node-concern` → `node-consequence` → `node-impact`: yellow, orange, red, getting darker in that order in both themes so the three differ in lightness, not hue alone
- Any shape filled `node-sustainable`: considered sustainable. It sits closer to the ground than every tier color (lighter in light mode, darker in dark mode), so it differs in lightness, and the shape still shows the tier
- Each tier keeps one hue in both themes: darker shades in light mode, lighter in dark. Tiers whose hues look alike to colorblind readers (the two blues, the three footprint diamonds, and sustainable against every tier) also differ in lightness.
- Dashed outline on `stage`: linked on one side only, or not linked yet (expected while the database grows)

One palette serves markers and labels: every `node-*` color passes 6:1 as text on `bg`, `panel` and `stage` in both themes, so tier column heads and labels use the `node-*` color of their tier. The `tier-*-text` tokens are aliases of those colors, kept so existing pages keep working; new work can use `node-*` directly.

## Typography

Three Google families, no others:

- **Fraunces** (`--font-display`, 400): headlines and titles only. Tight leading (1.02–1.2) and slight negative tracking at large sizes.
- **IBM Plex Sans** (`--font-sans`, 400/500/600): everything people read or press.
- **IBM Plex Mono** (`--font-mono`, 400/500): data values only: chips, tags, legends, counts, "beta". "beta" is always a small pill (1px `edge` outline, `radius-pill`), in the header, the menu and the Ask AI panel.

**Section titles**: the `h2` of every page section uses the `woo-section-title` class (`heading-1`, at most 24ch, balanced wrap), so they all match. Don't restyle it on a page or in a component; a section sets only the space below it. Two kinds of `h2` differ on purpose: a title inside a panel or card (Ask AI, the map's floating card) is smaller, and the footer's column heads are labels.

**Lead-ins** (the short line above a section or panel heading, such as "Explore Data", "Browse", "Interactive map", "Ask AI"): IBM Plex Sans 600, 15px, in the text color (`ink`, or the inverse text on inverse panels), sentence case, 10–12px above the heading. Use one only where it names the page or section; don't add one above every heading.

The scale is in the Typography section. Large sizes are fluid: `display` is `clamp(36px, 4.2vw, 60px)`, `heading-1` is `clamp(30px, 3.2vw, 46px)`. Titles on cards and panels are fluid too and reach full size at about the same width as `heading-1`, so they stay smaller than the section title at every width; their values are in the comments in `tokens.css`. Keep body copy at 16px or above with lines under about 65 characters; the hero lead runs to 46ch.

On the homepage, a few titles sit between steps (at full size: teaser 26px, CTA bar 22px, featured article 36px). On new pages use the nearest scale step.

## Layout

- Content is centred, max `container-max` (1440px), with `gutter` side padding (`max(16px, 3vw)`).
- Section rhythm: `space-12` (104px) between sections on desktop and `space-10` (64px) on phones; `space-9` (48px) when a section continues the one before it. Footer: `space-11` (88px) above it on desktop, 64px on phones.
- Grids use `repeat(auto-fit, minmax(min(<n>px, 100%), 1fr))` so cards wrap without breakpoints: 280px for three-up rows, 340px for two-up cards.
- One breakpoint, `breakpoint-compact` (820px), applied as a **container query** on the page root: cards stack, the map turns vertical, paddings tighten to 16px. The header collapses to Menu earlier, at a 1068px container width, because its two-word nav items and buttons wrap below that.
- Nothing may set a fixed width wider than its container. Check every page at 390px for horizontal scroll.
- If a stylesheet rule must override an inline style (for example to hide something on phones), it needs `!important`. On the homepage, header items stayed visible on phones because the rule hiding them lost to their inline style.

## Shape and elevation

- Controls are pills or circles (`radius-pill`); cards and panels use `radius-md` (8px); floating panels and menus use `radius-lg` (10px).
- Cards have a 1px `ink` outline, not a shadow.
- The only shadow is `shadow-float`, a hard 2px ink offset plus a soft drop, for panels floating over the map. `shadow-menu` is for the suggestion list.

## Iconography and imagery

- Icons: the Icon component's set, 20px grid, 1.7 stroke, round caps, `currentColor`. Decorative (`aria-hidden`); the control carries the name.
- Short trait lists (such as the homepage principles) may put a 20px `accent` icon after each item's title: `verified` (curated, evidence-based), `ai-assist` (human work, AI-assisted), `perspectives` (multiple perspectives). They are decorative; the title carries the meaning.
- Icons in buttons carry meaning, not decoration: `arrow` for reading on into content on this site, `external` for anything that opens another site or app (with hidden text saying where), `heart` for Support. Every other button has no icon.
- Entries are drawn with EntryMarker, never with icons or emoji.
- Illustrations are built from entry markers and curved links (see the homepage "why" diagrams and the support tree). No stock photos of people.
- Article images need real alt text. Country flags come from flagsAPI (20–24px, lazy-loaded, alt text, hidden if they fail to load).
- Logos: use the files in Assets › Logos. The light wordmark and the green mark are for light grounds; the white wordmark and lime mark for dark grounds. Swap them with the theme.

## Accessibility rules

Target WCAG 2.1 AA on every page, in both themes and at 390px:

- **6:1 minimum**, above WCAG AA, for text at any size, icons, control outlines, focus rings and entry colors, in both themes and on `bg`, `panel` and `stage`. The footprint diamonds in light mode go down to 4:1 so their yellow, orange, red steps stay clearly apart. The only other exceptions are decorative or tinted: `line`, `line-strong`, `inverse-line` and `bubble` (text on it still passes), and the `node-sustainable` fill, which must differ in lightness from every tier color (3:1 graphic, never text). The tokens above pass when used as their notes say. When writing a usage note, write "on" before a token name only when that token really is the background: the Colors table's contrast check reads "on `token`" as the ground to test against.
- Touch targets at least 44px (`control-md`); chips may be 34px but sit 8px apart. Tags are 24px with a 32px press area, also 8px apart; the article's own link is the main target.
- A "Skip to main content" link first, landmarks (`header`, `nav` with labels, `main`, `footer`), one `h1` per page, no skipped heading levels.
- Interactive nodes in an SVG go inside `role="group"`, never `role="img"` (that hides them from screen readers).
- Search: visible-on-focus label or a visually hidden `<label>`, a results list that exists before it fills, and a polite live region announcing the count.
- Toggles keep a fixed name and report state with `aria-pressed`.
- Every control shows its state: see "Button states" below. Header nav items: `line-strong` bottom bar on hover, `ink-muted` while pressed. Phone menu rows: `line-strong` underline on hover, `line` fill while pressed. The current page is weight 600 with an `ink` bar (bottom on desktop, left on phones).
- External links say where they go ("Ask a question (opens the Ask AI app)").

## Button states

Built in `assets/css/components.css` for `woo-btn`, `woo-icb`, `woo-chip` and the submit button in `woo-search`. This is the only place these states are written down; other files link here.

Two ideas cover every control:

- **Wash**: a tint of `edge` over whatever is behind the button, 18% on hover and 34% while pressed. It is a tint, not a fixed fill, so it shows on `bg`, `panel`, `stage` and inverse panels alike.
- **Swap**: the primary button and Trace it trade fill and label. Lime with ink becomes ink with lime, using `brand` and `brand-ink`, and inside a dark-mode inverse panel it runs the other way. Nothing else swaps, so lime stays the loudest action on the page.

| State | Primary, Trace it | Secondary, ghost | Tertiary | Icon button, chip |
| --- | --- | --- | --- | --- |
| Hover | Swap, with a 2px `brand-edge` outline | 18% wash | Underline | 18% wash, outline in the text color |
| Pressed | Swap, with 20% `brand` mixed into the fill | 34% wash | 2px underline | 34% wash |
| Keyboard focus | 2px `focus` ring, 3px offset (0 on the homepage search field, which is joined to its button). The fill does not change | Same ring | Same ring | Same ring |
| Selected (`aria-pressed="true"`) | – | – | – | `ink` fill, `bg` icon or label. Hover mixes in 10% `bg`, pressed 20% |
| Open (`aria-expanded="true"`) | – | 18% wash, such as the header Menu button | – | – |
| Busy (`aria-busy="true"`) | A band of the label color at 20% travels left to right | Same band | Same band | Not used |
| Disabled | Lime goes away: no fill, `ink-muted` label, outline at 40% of the label color | Same; ghost has no outline | `ink-muted` label | Same as primary |

Rules:

- **Underlines belong to text links and tertiary buttons only.** A button with a fill or an outline never underlines its label.
- **An arrow or external icon after the label moves 3px right on hover.** An icon before the label (heart, menu) stays still. The label goes in a `<span>` with the icon right after it, as in the Button examples, or the movement does not apply. The round arrow button on article cards moves the same way.
- **Never use a dashed outline for disabled.** Dashed already means "+N more" on tags.
- **Hover styles sit inside `@media (hover: hover)`**, so they don't stick after a tap. On touch screens the pressed state is the feedback.
- **Color changes fade over 140ms; pressing is instant.** Under `prefers-reduced-motion` the fades, the arrow movement and the busy band stop, and busy shows as a still band.
- **Busy keeps its label and width.** Set `aria-busy="true"`, ignore further presses in the script, and announce the result in the page's live region. Use it only when the wait is likely to pass half a second.
- **Prefer hiding or explaining over disabling.** If a button must be off, use `disabled` on `<button>` and `aria-disabled="true"` on `<a>`, and stop the action in script for the link.
- **Contrast**: labels stay at 6:1 or more in every state, on every ground in both themes. The one exception is a busy tertiary button, 5:1 at its lowest.

## Homepage token map

The homepage prototype uses short CSS variable names. When implementing, rename them to the tokens:

| Homepage | Token | Homepage | Token |
| --- | --- | --- | --- |
| `--bg` | `bg` | `--surface` | `node-product` |
| `--panel` | `panel` | `--ingr` | `node-ingredient` |
| `--stage` | `stage` | `--origin` | `node-source` |
| `--fg` | `ink` | `--indus` | `node-industry` |
| `--muted` | `ink-muted` | `--concern` | `node-concern` |
| `--line` | `line` | `--conseq` | `node-consequence` |
| `--edge` | `edge` | `--impact` | `node-impact` |
| `--brand` | `brand` | `--sus` | `node-sustainable` |
| `--brand-fg` | `brand-ink` | `--t-product` | `tier-product-text` |
| `--brand-edge` | `brand-edge` | `--t-ingr` | `tier-ingredient-text` |
| `--accent`, `--focus` | `accent`, `focus` | `--t-origin` | `tier-origin-text` |
| `.inv` | `.woo-inverse` | `--t-indus` | `tier-industry-text` |
| `--line-strong` | `line-strong` | `--t-concern` | `tier-concern-text` |
|  |  | `--t-conseq` | `tier-consequence-text` |
|  |  | `--t-impact` | `tier-impact-text` |

## Rolling out to other pages

Every page is built from the same frame: Skip link → SiteHeader (with `current`) → `main` → content sections at the section rhythm → SiteFooter. Then, per page:

- **Explore Data / Atlas:** a compact page hero (lead-in, a one-line `heading-1`-sized title, one sentence with the live entry and country counts) so the map starts above the fold; the large two-column hero belongs to the homepage only. The map frame (`stage`, `ink` outline, `radius-md`) has one `panel` tool bar row: the SearchField, then "or start with" and its Chips. Zoom in/out, fit to view and reset (icon buttons with tooltips) float at the top-right of the map. Clearing the search also clears the selection. Back and forward through previously selected entries are tertiary buttons that name the entry (arrow + "Glucosamine"), hidden when there is nowhere to go, so they read as history rather than next/previous in a list. Legend under the map; entry details below it, spaced 16 / 4 / 12 / 24 px (tier, title, description, first section), 8px between sections, 12px rows, actions centred 32px below. Entry details end with "You might also be curious about": a block on the `bg` ground (not a section heading, since it is a suggestion rather than data), with a `heading-3` Fraunces title, one line ("Unexpected connections from across the map."; describe the connections, not the entries, and avoid the word "entry" in visible copy) and up to six entries from anywhere on the map, alternating between the entries that lead to the most concerns, consequences and impacts downstream and the entries with the most connections (countries left out), skipping anything already on the selected route, as chips with EntryMarkers, so people keep exploring. The last details section drops its divider; spacing alone separates it from the tinted block. Below it, one secondary "View the map" button and a tertiary "Ask AI more" link (it does not name the selected entry, since the Ask AI app does not receive it); the search sits at the top of the map, so there is no separate "Look up another entry" button. Tier rail per the saved Atlas spec.
- **Long lists (Browse):** show 48 entries (24 on phones) before "Show N more", with the last rows fading into the page to show the list continues; 48 fills three, two or one column evenly. The A–Z letter bar is plain mono letters, the current one bold and underlined; tier tabs stay as Chips. Sort is a secondary control: "Sort by" followed by plain text options at the end of the filter row, the current one bold and underlined.
- **Insights:** one featured article (Panel-style card with large image) then ArticleCards in a two-up grid; Tags link to topic pages.
- **Ask AI:** introduce it as an external app on an inverse panel with a secondary "Ask a question" button; show the question in a `bubble` and the answer drawn with EntryMarkers. Use the AskAIPanel component for this, the same on every page.
- **Insights:** use the InsightsSection component, showing the latest articles on every page, not tied to what the user selects.
- **Section priority** (highest first): the page's main task, Explore Data, Insights, Ask AI (beta), Support the project. Use it to decide prominence and, usually, order; it is a ranking, not fixed positions, so a page can place sections differently when its content calls for it.
- **Buttons on phones:** a single primary or secondary button runs full width; a tertiary button or link sits at the right. Two related buttons stack, each full width.
- **Phone menu:** the main links, then Ask AI (beta) after About, then a Dark mode switch row, then a full-width Support the project button.
- **About and Support:** text pages: `heading-1`, `body-lg` intro, 65ch body column, one primary Button at the end.

Before shipping a page: check both themes, check 390px for overflow, tab through it, and run an automated scan (axe) with no violations.

