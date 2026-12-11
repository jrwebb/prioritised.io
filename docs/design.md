# Design notes

## Direction: Swiss (International Typographic Style)
Objective, systematic, authoritative. Applies to the homepage and Siftr.
Reference: https://aesthetic.fyi/swiss-design/

## Grid
- Strict 12-column grid. Homepage content is indented to start in line with the right edge of the Prioritised.io wordmark (`--indent`); on phones it runs full width.
- Spacing on a 4px scale, mostly multiples of 8px.
- Siftr's matrix uses the full width. Siftr has no faded section numbers, so its four numbered steps stand out.
- Siftr header: Prioritised / Siftr (Prioritised links home), guide toggle, Add Initiative and a menu for everything else.
- On phones everything becomes one column.

## Type
- Inter only, self-hosted in `assets/fonts/`. No monospace or second face. Numbers use tabular figures.
- Two weights: 400 and 700. Hierarchy comes from weight and size.
- Headings (h1, h2, most h3): sentence case, tight letter-spacing (0 to -0.02em).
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
- The homepage shows each tool with real screenshots (`assets/screens/`), framed with a hairline and a grey caption. Recapture them when the tools change.
- Siftr's four steps use large blue numerals; their headings stay black.
- Controls are rounded: buttons, fields and radio cards 8px; menus and dialogs 12px with a soft shadow (0 12px 32px rgba(0,0,0,.12), 0 2px 6px rgba(0,0,0,.06)). Everything else stays square: cards, panels and rules have no rounded corners or shadows. No decorative icons. One gradient only: the site header and footer fade from pastel blue `#DCE7F9` to pastel violet `#E8E0F7` (left to right), under an 8px cobalt-to-violet stripe (`assets/site-nav.css`). Not used in the tools or anywhere else.
- Buttons: solid black (primary) or black outline. Pressed state: nudged down 1px, scaled to 98%, pale grey fill.
- Verdicts are square markers: blue Build Now, pale blue with blue outline Prototype / Test First, grey Defer, red outline and red text Do Not Do. Always paired with the word.

## Navigation
- Site header (homepage, Articles, FAQs, About when it exists): wordmark, then Siftr, Spottr, Articles, FAQs. Current page underlined in blue. On phones under 720px the links fold into a burger menu (`assets/site-nav.css`, `assets/site-nav.js`); without scripting they show inline.
- Footer repeats the links, then the "Built by" credit.
- Tool burger menus start with the site links (Prioritised home, the other tool, Articles, FAQs), then the tool's own actions.
- Articles live at `/articles/<slug>/`. `/why/` forwards to `/articles/code-is-cheap/`.
