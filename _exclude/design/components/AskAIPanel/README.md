# AskAIPanel

The Ask AI band, the same on every page that offers Ask AI (the homepage, Explore Data, Insights): an inverse panel that introduces Ask AI as a separate app, with an example card beside it showing a question, the small map Ask AI draws and a short answer that names its sources.

- One per page. Ask AI is in beta, so it ranks below the page's main task, Explore Data and Insights, but above Support the project (see the priority order in the README). Give it the section's `headingId` and label the surrounding `section` with it.
- The copy column sits on `inverse-bg` (`woo-inverse`); the example card is not inverted, so it uses the page's own `bg`, `stage`, `bubble` and entry colors in both themes.
- The button is secondary, never primary: Ask AI is a separate app, and lime stays reserved for Explore Data, search and Support. It carries the `external` icon and the hidden text " (opens the Ask AI app)".
- Keep the default copy so the panel reads the same everywhere. Change `title` or `body` only where a page needs to say something specific, such as "Ask about this entry" in an entry's details.
- `example={false}` drops the card for tight spaces (side columns, phones where the page is already long). When the panel is too narrow for both, the card stacks under the copy and both are centered; on phones, where the card fills the panel, the copy stays left-aligned.
- The example card is `aria-hidden`; its wrapper has `role="img"` and a description of the exchange, so screen readers get one sentence instead of the drawing.
