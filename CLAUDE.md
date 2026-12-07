# Prioritised.io
Tools for product managers. Siftr is the first.

## Layout
- `index.html`: homepage (leads with Siftr)
- `siftr/index.html`: the Siftr tool
- `siftr/alpha/index.html`: the earlier scored version, kept unlinked
- `spottr/`: built output of Spottr (source in the jrwebb/spottr repo; rebuild there with `npm run build` and copy `dist/` here)
- `docs/`: copy, design notes, roadmap

## Stack
Static HTML, CSS and JavaScript. No build step. Hosted on GitHub Pages.

## Rules
- Copy lives in `docs/copy/`. Don't rewrite it without asking.
- Follow `docs/design.md`.
- British English.
- Siftr data stays in the browser. No tracking without asking.
- Preview on desktop and mobile before saying it's done.
- Ask before pushing to main (pushing publishes the site).
- This repo is public: no private notes or secrets.
- No em dashes in interface text or copy. In pick-lists use "3: Medium".
