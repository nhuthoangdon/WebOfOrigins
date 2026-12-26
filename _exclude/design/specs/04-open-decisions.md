# Open decisions for the owner

Agents: ask about these when you reach them. Don't choose silently.

## Decided on December 23, 2026

1. **The network on phones:** show only the selected route, top to bottom, like the homepage preview. Built in `atlas/`. The owner may refine it later on the live site.
2. **Turnstile:** remove it. The site has no form or protected action for it to guard. See Phase 2 and Phase 5 in the plan.
3. **References and "Last updated":** keep both, in a small line under the legend. Built in `atlas/`.

4. **First visit theme:** follow the visitor's system setting (built in Phase 1).
5. **Ask AI:** keep both. The header links to the `/wooai` page; the "Ask a question" buttons open the app in a new tab.
6. **Series line on article cards:** posts have a short `series` field; the cards show it and fall back to `topic` when it is missing. Add `series` to new posts.
7. **"Entry" and "entries":** use "substances" in important copy (headings, buttons, calls to action). Keep the approved wording in normal or small text, and where it literally means data entries. On the homepage only the button changed: "Browse all substances". Apply the same rule in Explore Data ("Find an entry by type" is a heading, so ask if unsure).
8. **"Trace it" on phones:** a search icon on both the homepage and Explore Data, still named "Trace it" for screen readers.

## Can wait

9. Article title "Effectiveness of Glucosamine Supplements: Does it really work?" ("it" and "Supplements" don't agree).
10. British spelling in some entry names (Fertilisation, Urbanisation, Hydrolysed), to be fixed in the data.
11. Flags: loaded from flagsapi.com, with an emoji if that fails, and Windows shows letters instead of emoji flags. Self-hosting the 41 flags would be faster and more private.
