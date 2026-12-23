# Spec 1: page shell, shared by every redesigned page

Pictures: `mockups/components/SiteHeader-*.png`, `SiteFooter-*.png`, `SiteHeader-phone-menu-open-*.png`

## Layout file

`_layouts/woo.html`:

```html
<!DOCTYPE html>
<html lang="en">
{% include woo/head.html %}
<body class="woo-root">
{% include woo/header.html %}
<main id="main" tabindex="-1">
{{ content }}
</main>
{% include woo/footer.html %}
<script src="{{ '/src/site.js' | relative_url }}" defer></script>
{% for s in page.scripts %}<script src="{{ s }}" defer></script>
{% endfor %}
</body>
</html>
```

`_includes/woo/head.html`, in this order:

1. `<meta charset>` and viewport.
2. `{% include woo/theme-boot.html %}`, before any stylesheet, so the wrong theme never flashes.
3. `{% seo %}`. It already writes `<title>` and the canonical link, so don't repeat them as `_includes/head.html` does today.
4. Preload two fonts: `fraunces-latin-opsz-normal.woff2` and `ibm-plex-sans-latin-400-normal.woff2`.
5. `fonts.css`, `tokens.css`, `components.css`, `site.css`, then the page's own files (`{% for c in page.styles %}`). The order matters.
6. The existing favicon links.

Don't load: `assets/main.css`, `src/script.js`, jQuery, particles, Font Awesome, Google Fonts.

`#main` needs `outline: none` when it receives focus from the skip link.

## Page frame

Skip link → header → `main` → sections → footer. One `h1` per page and no skipped heading levels.

| Element | Rule |
| --- | --- |
| Content width | `.woo-wrap`: max `--container-max`, side padding `--gutter` |
| Between sections | `.woo-sec`: `--space-12`, on phones `--space-10` |
| Above the footer | `--space-11`, on phones `--space-10` |
| Card grids | `repeat(auto-fit, minmax(min(Npx, 100%), 1fr))`: 280px for three across, 340px for two |

## Theme

- `data-theme="light"` or `"dark"` on `<html>`. Saved in the existing `localStorage` key `theme`, so returning visitors keep their choice.
- First visit follows the system setting (the old site always started dark).
- `theme-boot.html` and `site.js` also keep the old `light-mode` class in step, so old and new pages agree during the move.
- The Atlas watches `data-theme` and redraws by itself.

## Header

- Bar 72px tall, hairline below. It scrolls away with the page; drop the old hide-on-scroll script.
- Links: Home `/`, Explore Data `/datavis`, Insights `/insights`, About `/about`; then Ask AI (beta) `/wooai`, Support the project `/sponsor`, theme button.
- Current page: `aria-current="page"`, bold, 3px underline. Insights stays current on articles.
- Theme button: fixed name "Dark mode" with `aria-pressed`. In the phone menu: `role="switch"` with `aria-checked`.

## Footer

- Explore: Explore Data, Insights, Ask AI (beta) `/wooai`, Glossary `/glossary`. Project: About, Support the project `/sponsor`, Contact `mailto:weboforigins@gmail.com`.
- Follow: X, Facebook, LinkedIn. Bottom bar: License `/licensing`, Disclaimer `/disclaimer`, Privacy `/privacy`.

## States for every control

| Control | Hover | Focus | Pressed or current |
| --- | --- | --- | --- |
| Primary button | Underlined label, same fill | 2px `--focus` ring, 3px offset | – |
| Secondary button | `--panel` fill (inside an inverse panel: underline) | Same ring | – |
| Tertiary button, links | Underline | Same ring | – |
| Chip | `--panel` fill | Same ring | `--ink` fill, `--bg` text, `aria-pressed="true"` |
| Icon button | Outline in the text color, `--bg` fill | Same ring | `--ink` fill when it is a toggle |

Motion is minimal: 150ms on the menu switch, 120ms on the expand arrow, 600ms ease-in-out when the network moves to a selection. Turn CSS transitions off under `prefers-reduced-motion`.

## Phone rules for every page

The layout changes once, at 820px (`--breakpoint-compact`).

- **Header:** 64px bar with the logo and a Menu button. The menu opens in place and pushes the page down: Home, Explore Data, Insights, About, Ask AI (beta), Dark mode switch, then a full-width Support the project button. Rows are 48px. Below 360px the logo shrinks to 28px tall.
- **Side padding:** 16px (`--gutter` does this).
- **Buttons:** one primary or secondary button is full width. Two stack, each full width. A tertiary button sits at the right.
- **Panels:** the Ask AI example card goes under its text.
- **Article cards:** image on top, one tag plus "+N more", then a full-width "Read the article" row in place of the round arrow. "All insights" becomes a full-width button after the cards.
- **Footer:** brand block, divider, two equal link columns with 44px rows, divider, "Follow" on one row with its three buttons, then a centered bottom bar with room for the home indicator.
- **Touch targets:** 44px or more. Chips may be 36px tall if they sit 8px apart.
- **No sideways scroll at 390px**, and nothing wider than its container.

## Insights section (same on every page)

`components/InsightsSection/jekyll-include.html` is ready to use: the newest post featured, the next two as cards. It was tested with the five current posts.

| Slot | Field | Note |
| --- | --- | --- |
| Series line | `topic` | Some topics run to three lines on phones. See open decisions |
| Title | `short_title` | |
| Summary | `excerpt` | |
| Tags | `tags` | First 3 featured, 2 on cards, 1 on phone cards, then "+N more" |
| Image alt | `image_title`, else `short_title` | Current titles include photo credits; a dedicated `image_alt` field would be better |

The mockup shows three hand-picked articles. The live section shows the three newest, so it will differ.

## Ask AI panel (same on every page)

Use `components/AskAIPanel/example.html` as it is. The button opens `https://web-of-origins-ai.vercel.app/` in a new tab. One per page.
The floating "Ask AI" button from the old site is not in the new design, so leave it out.
