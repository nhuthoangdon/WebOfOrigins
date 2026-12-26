# IconButton

A 44px circle holding one icon, for actions that are clear from the icon alone and repeated in context: the theme toggle, the arrow on an article card, social links.

- `label` is required and becomes the accessible name ("Dark mode", "Read Glucosamine Sources and Impacts").
- The outline is `edge` (3:1), never `line`. Pressed toggles fill with `ink` and set `aria-pressed`.
- If the meaning is not obvious from the icon, use a Button with a text label instead.
- States (hover, pressed, focus, selected, disabled): see "Button states" in the design system guidelines.
