# Open decisions for the owner

Agents: ask about these when you reach them. Don't choose silently.

## Decided on December 23, 2026

1. **The network on phones:** show only the selected route, top to bottom, like the homepage preview. Built in `atlas/`. The owner may refine it later on the live site.
2. **Turnstile:** remove it. The site has no form or protected action for it to guard. See Phase 2 and Phase 5 in the plan.
3. **References and "Last updated":** keep both, in a small line under the legend. Built in `atlas/`.

## Needed during the build

4. **First visit theme.** The old site starts dark. The new one follows the visitor's system setting. Keep that?
5. **Ask AI in the header.** It links to the existing `/wooai` page. The "Ask a question" buttons open the app directly in a new tab. Keep both?
6. **Series line on article cards.** It uses the post's `topic`, and some are long ("Glucosamine: commercial sources, production methods, environmental impacts, and sustainability"). Add a short `series` field to the posts?

## Copy to confirm

7. **"Entry" and "entries".** The guideline is to avoid these words in visible copy, but the approved mockups use them: "maps 194 entries so far", "Browse all entries", "Find an entry by type", "click any entry on the map". Built as approved unless you want new wording.
8. **"Trace it" on phones.** The homepage shows a search icon; Explore Data keeps the text. Make them the same?

## Can wait

9. Article title "Effectiveness of Glucosamine Supplements: Does it really work?" ("it" and "Supplements" don't agree).
10. British spelling in some entry names (Fertilisation, Urbanisation, Hydrolysed), to be fixed in the data.
11. Flags: loaded from flagsapi.com, with an emoji if that fails, and Windows shows letters instead of emoji flags. Self-hosting the 41 flags would be faster and more private.
