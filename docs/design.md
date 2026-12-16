# Design notes

## Direction: Swiss (International Typographic Style)
Objective, systematic, authoritative. Applies to the homepage and Siftr.
Reference: https://aesthetic.fyi/swiss-design/

## Grid
- Strict 12-column grid. Homepage content is indented to start in line with the right edge of the Prioritised.io wordmark (`--indent`); on phones it runs full width.
- Spacing on a 4px scale, mostly multiples of 8px.
- Siftr's matrix uses the full width. Siftr has no faded section numbers. Its five sections carry the only numbers on the page.
- Siftr header: Prioritised / Siftr (Prioritised links home), guide toggle, Add Initiative and a menu for everything else.
- On phones everything becomes one column.

## Type
- Two faces, both free (SIL Open Font License) and self-hosted in `assets/fonts/`: Albert Sans for headings (h1 to h4) and the Prioritised.io wordmark, Inter for everything else (body, buttons, labels, tables, charts). Chosen Dec 2026 because Inter alone read as generic. No monospace. Numbers use tabular figures.
- Two weights: 400 and 700. Hierarchy comes from weight and size.
- Headings (h1, h2, most h3): sentence case, tight letter-spacing (0 to -0.02em).
- Page titles (h1, every site page, Dec 2026, James): `clamp(1.7rem, 3.3vw, 2.5rem)`, so 2.5rem (40px) on desktop and 1.7rem (27px) on phones, growing between about 820px and 1210px wide. Phones stay a step above h2 (`clamp(1.35rem, 2.6vw, 2rem)`), at the same ratio as desktop. The tools' header titles are h1s too but stay small (1.1rem).
- Homepage (Dec 2026): no tracked capitals anywhere. Nav, buttons, labels, card titles and footer are sentence case and untracked. No eyebrow above the hero headline. Siftr and Spottr headers match: “Prioritised.io / Siftr” in sentence case, untracked, same side margins as the site. Inside the tools, buttons, small labels and tabs still use uppercase; letter-spacing 0.1em to 0.2em.
- Curly quotes and apostrophes in copy. No arrows glued to link text, no middle-dot lists, no emoji.
- Flush left, ragged right. Nothing centred.

## Colour
- Black `#000` on white `#fff`.
- Cobalt blue `#1F4FBF` is the main accent: rules, focus outlines, indicators, step numerals, ticks and key Siftr values.
- Pale blue `#C9DFF4`: the Prototype / Test First marker. Lighter `#EFF6FD`: priority statement background.
- Red means caution only: `#ff0000` for high risk and the homepage crosses, `#D00000` for Do Not Do and for "to check" notes on imported data (readable as small text).
- Greys only for secondary text (`#555`, `#aaa` on black), hairlines (`#ddd`) and pressed buttons (`#e8e8e8`).
- Every colour on the homepage goes through a `:root` variable.
- Homepage headings that name a tool take its colour: Siftr cobalt `#1F4FBF`, Spottr violet `#613DC1`.

## Elements
- Thin horizontal rules divide content. No boxed cards where a rule will do.
- The homepage shows each tool with real screenshots (`assets/screens/`), framed with a hairline, no caption. Recapture them when the tools change.
- Siftr opens on a worked example (a news publisher). A pale blue banner with a blue left rule says it is an example and offers Start your own or Start from this example; each section heading carries a small blue outlined Example tag. The example is never saved and never overwrites the visitor's own data.
- In the visitor's own Siftr, a three-part progress strip (Say what matters, Add your bets, Decide) replaces the banner, without numbers. Each empty part asks for one thing (e.g. Now write your Even/Overs) with the publisher's answer beside it in a dashed grey box, open on wide screens and collapsed on phones. The map, close calls and Decision Brief stay locked, with grey headings, until there are 3 bets. The first empty part is marked as the one to do next (a small cobalt Start here or Next step label and an animated cobalt edge); later prompts are faded with their examples hidden until it is their turn.
- Controls are rounded: buttons, fields and radio cards 8px; menus and dialogs 12px with a soft shadow (0 12px 32px rgba(0,0,0,.12), 0 2px 6px rgba(0,0,0,.06)). Everything else stays square: cards, panels and rules have no rounded corners or shadows. No decorative icons. Illustrations (Dec 2026, James): the homepage hero's isometric drawing (`assets/hero-art.svg`), a tangled cobalt structure for Siftr and a small violet cluster with a target for Spottr, on white with a faint grid. Beside the hero text on wide screens, under the buttons on phones. Each tool also has its half on its own (`assets/siftr-art.svg`, `assets/spottr-art.svg`): left of the Siftr section heading and right of the Spottr section heading on the homepage, and beside the intro at the top of each tool (Siftr left, Spottr right, on Spottr's welcome screen). On phones they sit above the text, smaller. Decorative, so empty alt text. The black micro-frictions slice has its own drawing (`assets/micro-frictions-art.svg`): a sprawl of dim grey blocks on a faint grid with violet target rings marking friction, right of the text on wide screens and under the stats on phones. Blocks stay dim so the rings and stats lead. The Even/Over guide has a cobalt balance (`assets/even-over-art.svg`): a plank on a pivot, the chosen side low with solid blocks, the other side lifted with pale ones, beside the title on wide screens and under the lead on phones. The guides page has cobalt steps (`assets/guides-art.svg`): four blocks rising, pale to solid, with a small violet cube on the top step, beside the list on wide screens and under the heading on phones. Only tool colours and their tints. Generated from a script (kept outside the repo), so redraw rather than hand-edit. Three gradients only. The site footer fades from pastel blue `#DCE7F9` to pastel violet `#E8E0F7`, left to right (`assets/site-nav.css`). And attention edges (Dec 2026, James): the 4px accent bar on anything that asks for action flows slowly from the accent to a lighter tint and back, top to bottom, one pass every 3 seconds. In Siftr: the example banner, the next-step marker and Siftr asks (cobalt, light `#7FA6EC`). In Spottr: banners that ask for action (violet, light `#A98BE6`). Information panels (Spottr's iceberg note and setup guide) and red cautions stay still. When several could show at once, only the one needing action moves (Siftr asks is still while a next step is marked). With reduced motion turned on, every bar is plain. And Siftr's numbered section headers (Dec 2026, James): a still band under the black rule that fades from pale grey `#ececec` to white, left to right, white from 70% across, so each section stands apart. Not used anywhere else.
- Scroll reveal (site pages only, not the tools; `assets/reveal.js`): headings, copy and illustrations fade and rise into place in reading order. Each section starts with its heading, then the text under it one step apart (0.12s); illustrations arrive with their heading, or on their own when stacked further down on phones. Text never appears before its heading. With reduced motion turned on, everything shows at once.
- Feedback form (Dec 2026): the last thing in Siftr and Spottr, and on About (#contact). Black rule above, 4px still accent edge on the left in the tool’s colour (cobalt on About), sentence-case buttons. Built once in `assets/feedback.js`; copy in `docs/copy/feedback.md`.
- Buttons: solid black (primary) or black outline. Pressed state: nudged down 1px, scaled to 98%, pale grey fill.
- Siftr's bet groups (step 3, Dec 2026, James): each group (Quick wins, Big bets, Must do, Find out first...) has a sentence-case heading at 1.35rem under a 3px black rule, with its count in cobalt beside it. The group's rule (bold) and advice share one line underneath. Under the section intro, a row of rounded pills (name and cobalt count) jumps to each group.
- Verdicts are square markers: blue Build Now, pale blue with blue outline Prototype / Test First, grey Defer, red outline and red text Do Not Do. Always paired with the word.

## Navigation
- Site header (homepage, Guides, FAQs, About): wordmark, then Siftr, Spottr, Guides, FAQs, About. Current page underlined in blue. On phones under 720px the links fold into a burger menu (`assets/site-nav.css`, `assets/site-nav.js`); without scripting they show inline.
- Footer repeats the links. No personal credit line (removed Dec 2026).
- Tool burger menus start with the site links (Prioritised home, the other tool, Guides, FAQs), then the tool's own actions.
- Guides live at `/guides/<slug>/`. `/why/` and the old `/articles/` paths forward to `/guides/`.
