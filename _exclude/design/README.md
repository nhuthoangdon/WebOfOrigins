# Web of Origins design handoff

Prepared December 23, 2026 from the round 5 homepage and Explore Data mockups, the WOO Design System and the live Atlas.

## Start in VS Code

1. Open the **WebOfOrigins** folder itself in VS Code (not `_exclude/design/`).
2. Open Claude and paste:

   > Read @_exclude/design/CLAUDE.md and @_exclude/design/IMPLEMENTATION-PLAN.md. Do Phase 0 only, then show me the diff and wait.

3. When you're happy, continue one phase at a time:

   > Do Phase 1 from @_exclude/design/IMPLEMENTATION-PLAN.md. Stop after its checks and list anything you need me to decide.

This folder lives in `_exclude/` because Jekyll skips folders whose names start with `_`, so it never reaches the live site. Phase 0 adds a short `CLAUDE.md` at the
top of the repo, because Claude loads that one at the start of every session but reads the one in this folder only once it opens a file here.

## What's inside

| Folder or file | What it is |
| --- | --- |
| `CLAUDE.md`, `AGENTS.md` | Instructions for AI agents |
| `IMPLEMENTATION-PLAN.md` | Build order, target files, checks |
| `specs/` | Shell and phone rules, homepage, Explore Data, open decisions, design system guidelines |
| `css/` | Only `fonts.css`, for `components/gallery.html` and `reference/`. Tokens and component styles live in `assets/css/` in the repo root |
| `components/` | Notes and plain HTML for each component. Open `gallery.html` in a browser to see them all |
| `atlas/` | The Atlas split into HTML, CSS and JS for Jekyll, plus the original single file |
| `assets/` | Logos and self-hosted fonts (open license, included) |
| `mockups/` | Images: home, Explore Data, components; light, dark, desktop, phone |
| `reference/` | Browser-openable copies of the mockups, for exact copy and drawings |
| `notes/` | Tests to run on the live Atlas |

## Before you build

`specs/04-open-decisions.md` lists the questions only you can answer. None of them blocks the build.
