# Button

Pill-shaped action for anything that does or opens something. **Primary** (lime fill, `brand` with `brand-ink` text and a `brand-edge` outline) is reserved for three destinations: Explore Data (wherever it appears), search ("Trace it") and Support the project. Every other action is secondary, even when it is a section's only button: Ask AI's "Ask a question" stays secondary because it opens a separate app. Inside an inverse panel in dark mode the primary turns dark with lime text (`inverse-brand`, `inverse-brand-ink`), because lime on the light panel would barely show (1.1:1); the `woo-inverse` class does this for you. **Secondary** is an outline in the current text colour, so it works on `bg`, `panel` and inside an inverse panel without changes. **Tertiary** is accent-coloured text (`accent`, brand green in light, lime in dark) with no outline or fill, underlined on hover, and an `arrow` after the label. Use it for a quieter next step beside a primary or secondary button, such as "View the full flow" next to "Explore Data" on the homepage map; usually `md`, with the destination spelled out in hidden text (`<span class="woo-sr"> of Glucosamine in Explore Data</span>`). **Ghost** has no outline and is for low-emphasis header actions.

- Sizes: `lg` 48px (section calls to action), `md` 46px (cards, floating panels), `sm` 44px (header). Never smaller than 44px.
- Labels are short, verb first, sentence case, and name the destination: "Explore Data", "Read Insights", "Read the article", "Donate". Section names match the header nav exactly. Keep enough words to make sense out of context (screen-reader users often hear a list of buttons and links on their own): "Browse all entries", not "Browse all". Avoid "Click here", "Learn more", "Submit".
- Pass `href` for navigation (renders an `<a>`), omit it for in-page actions (renders a `<button>`).
- Icons are 16px, 8px from the label, and only where they add information the label doesn't:
  - `arrow` after the label: goes on to read content on this site ("Read the article", "Open in Explore Data" on the map's floating card, "Trace it" in the example questions).
  - `external` after the label: opens a separate site or app ("Ask a question" opens the Ask AI app). Also add visually hidden text saying where it goes: `<span class="woo-sr"> (opens the Ask AI app)</span>`.
  - `heart` before the label: Support the project only.
  - No icon on anything else ("Browse all entries", "Read Insights", "Explore Data"): the label already says where it goes. Don't add icons for decoration or to make buttons look alike.
  The icon is decorative (`aria-hidden`); the label carries the meaning.
- On phones, stacked button pairs go full width (`block`).
- Don't outline secondary buttons in lime: lime fails 3:1 on light grounds (1.3:1) and would blur the primary/secondary pair in dark mode.
- States (hover, pressed, focus, busy, disabled): see "Button states" in the design system guidelines.
