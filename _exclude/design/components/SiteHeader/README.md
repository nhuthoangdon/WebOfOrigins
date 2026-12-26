# SiteHeader

The global header for every page: logo, main nav (Home, Explore Data, Insights, About), Ask AI (beta), the lime "Support the project" button and the dark-mode toggle.

- The current page gets `aria-current="page"`, weight 600 and a 3px `ink` underline.
- Below 1068px of container width, before its items would wrap, everything except the logo collapses into a "Menu" button that opens an inline panel (`aria-expanded`, `aria-controls`). The bar shrinks to 60px.
- Pass `current` with the page name; pass `onToggleTheme` and `dark` to wire the theme switch. The toggle keeps the fixed name "Dark mode" and reports its state with `aria-pressed`.
- Put a "Skip to main content" link before it on every page.
