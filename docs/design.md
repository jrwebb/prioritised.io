# Design notes

## Direction: Swiss (International Typographic Style)
Objective, systematic, authoritative. Applies to the homepage and Siftr.
Reference: https://aesthetic.fyi/swiss-design/

## Grid
- Strict 12-column grid with asymmetric splits (homepage sections: 3 + 9).
- Spacing in multiples of 8px.
- Siftr's matrix uses the full width. Siftr has no faded section numbers, so its four numbered steps stand out.
- Siftr header: Prioritised / Siftr (Prioritised links home), guide toggle, Add Initiative and a menu for everything else.
- On phones everything becomes one column.

## Type
- Inter only, self-hosted in `assets/fonts/`. No monospace or second face. Numbers use tabular figures.
- Two weights: 400 and 700. Hierarchy comes from weight and size.
- Headings (h1, h2, most h3): sentence case, tight letter-spacing (0 to -0.02em). Uppercase is reserved for tool names, buttons and CTAs, small labels and tabs, and the comparison card titles; letter-spacing 0.1em to 0.2em.
- Flush left, ragged right. Nothing centred.

## Colour
- Black `#000` on white `#fff`.
- Cobalt blue `#1F4FBF` is the main accent: rules, focus outlines, indicators, step numerals, ticks and key Siftr values.
- Pale blue `#C9DFF4`: the Prototype / Test First marker. Lighter `#EFF6FD`: priority statement background.
- Red means caution only: `#ff0000` for high risk and the homepage crosses, `#D00000` for Do Not Do and for "to check" notes on imported data (readable as small text).
- Greys only for secondary text (`#555`), hairlines (`#ddd`) and faded section numbers (`#e8e8e8`).

## Elements
- Thin horizontal rules divide content. No boxed cards where a rule will do.
- Large faded numbers (01, 02) mark homepage sections.
- Siftr's four steps use large blue numerals; their headings stay black.
- Controls are rounded: buttons, fields and radio cards 8px; menus and dialogs 12px with a soft shadow (0 12px 32px rgba(0,0,0,.12), 0 2px 6px rgba(0,0,0,.06)). Everything else stays square: cards, panels and rules have no rounded corners or shadows. No gradients or decorative icons.
- One exception: a soft animated fog along the bottom of the homepage hero (`assets/fog.js`). It uses very pale greys (`#E2E4E7`, `#D3D8DE`, a trace of `#1F4FBF`), sits behind the content, rises faintly into the lead paragraph but stays clear of the headline, and holds a still frame with reduced motion. Don't add it anywhere else.
- Buttons: solid black (primary) or black outline.
- Verdicts are square markers: blue Build Now, pale blue with blue outline Prototype / Test First, grey Defer, red outline and red text Do Not Do. Always paired with the word.
