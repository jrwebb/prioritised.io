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
- Headings, labels, tabs and buttons: uppercase, letter-spacing 0.1em to 0.2em.
- Flush left, ragged right. Nothing centred.

## Colour
- Black `#000` on white `#fff`.
- Red `#ff0000` is the only accent: rules, focus outlines and indicators. Never body text or large fills.
- Greys only for secondary text (`#555`), hairlines (`#ddd`) and faded section numbers (`#e8e8e8`).

## Elements
- Thin horizontal rules divide content. No boxed cards where a rule will do.
- Large faded numbers (01, 02) mark homepage sections.
- Siftr's four steps use large red numerals; their headings stay black.
- No rounded corners, shadows, gradients or decorative icons.
- Buttons: solid black (primary) or black outline.
- Verdicts are square markers: black Build Now, red Prototype / Test First, grey Defer, outline Do Not Do. Always paired with the word.
