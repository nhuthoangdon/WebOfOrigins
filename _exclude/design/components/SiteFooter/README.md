# SiteFooter

The global footer: logo, one-line description, the Explore Data call to action, link columns (Explore, Project), Follow links, and a bottom bar with the licence line and legal links.

- On phones (container under 820px):
  - The brand block sits above a divider.
  - The link columns become two equal columns, 24px apart, with 44px rows. Columns can shrink and long link text wraps, so nothing pushes the page wider than the screen.
  - Follow becomes one row: the label on the left, the three buttons on the right.
  - The bottom bar is centred: the mark and licence line, then License, Disclaimer and Privacy, with room below for the home indicator.
- Keep column titles as `h2` inside labelled `nav` elements.
- Social links hide their letter glyph from assistive tech and carry a visually hidden name ("Web of Origins on LinkedIn"). The hidden name is positioned inside its button, so it can't add width at the screen edge.
