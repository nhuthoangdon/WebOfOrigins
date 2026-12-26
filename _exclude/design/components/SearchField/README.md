# SearchField

The site's main way in: a pill search field joined to a lime "Trace it" button. Used at the top of the homepage map and in Explore Data.

- Always has a real `<label>` (visually hidden) and `role="search"` on the form.
- Placeholder names what can be searched: "Search a product, ingredient, material or industry". It is a hint, not the label.
- `compact` (phones, or narrow tool bars) swaps the button text for a search icon; the accessible name stays "Trace it".
- Suggestions open in a list under the field (`radius-lg`, `shadow-menu`) and a polite live region announces how many there are. When nothing matches, say so and offer a next step: "Nothing matches yet. Try a shorter word, or search every entry in Explore Data."
- States (hover, pressed, focus, busy, disabled): see "Button states" in the design system guidelines.
