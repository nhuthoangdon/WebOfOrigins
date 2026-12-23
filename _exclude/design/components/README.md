# Components

Open `gallery.html` in a browser for all of them, with a light and dark switch.
Each folder has `README.md` (when and how to use it, from the design system) and `example.html` (plain HTML to copy).

- Styles: `css/components.css`. Classes start with `woo-`. Tokens are required.
- **Ready for Jekyll:** `SiteHeader/jekyll-include.html`, `InsightsSection/jekyll-include.html`. `SiteFooter` and `AskAIPanel` examples can be used as they are.
- **Behavior:** `theme-boot.html` (first in `<head>`) and `site.js` (theme switch, phone menu). Tested in a browser.
- `SiteHeader/menu-open.html` only shows the open menu; the include already contains it.
- The design system's READMEs mention props such as `variant` or `compact`. On this site those are classes: `woo-btn-primary`, `woo-btn-tertiary`, `woo-btn-md`, `woo-btn-sm`, `woo-btn-block`, `woo-search-compact`, `woo-panel-floating`, `woo-inverse`.
- `href="#"` in an example is a placeholder. Header and footer links are real.

One change from the design system's CSS: the `.woo-root button` reset is wrapped in `:where()`. Without that it overrides chips and buttons when `woo-root` is on `<body>`.
`css/site.css` is new: skip link, page frame, and the phone version of ArticleCard, which the design system describes but had no CSS for.
