# Tag

A topic link on articles and entries, in IBM Plex Mono at 12px, lowercase as written by the author.

- 24px tall with 8px side padding, so it reads as a label and not as a chip: chips are 34px controls that pick something, tags are small links to a topic. An invisible edge makes the press area 32px tall; keep tags 8px apart.
- Each tag links to that topic. Show up to three; collapse the rest into a dashed "+N more" tag whose accessible name says what it does ("5 more tags, see the article").
- On narrow cards show one tag plus the "+N more" tag; never let tags scroll sideways.
- Outline is `edge`; the "+N more" tag uses a dashed `ink-muted` outline.
