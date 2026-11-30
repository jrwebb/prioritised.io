# Roadmap
## Now
- Homepage live at prioritised.io
- Siftr redesign at /siftr/

## Before launch
- Check the privacy claims in the copy against the Siftr code
- Way to carry saved Siftr data over from the old address
- Replace externally loaded libraries where practical

## Later
- More tools

## Siftr changes so far (this copy only, not the old repo)
- Limit of 100 initiatives, when adding or importing
- Fixed CSV import: volumes such as "2k" and "300-500", "Summary" and "Estimate" headings, and warnings for guessed values
- Imported initiatives with unreadable or changed values are marked "To check" in red, with a filter and "Mark as checked"; blank fields get a quieter grey note. The filtered view can mark everything shown as checked.
- Reordered Preferences; acquisition levels are set by where each range ends
- New score with a "big win" setting and a score breakdown (see siftr-scoring.md)
- Restyled in the Swiss style (see design.md)
- Fixed: editing a "1.0× Validated A/B Test" item wiped its evidence rating
- Fixed: chart bubbles now use the verdict colours
- Header no longer sticks on phones
- Below desktop width the matrix shows each initiative as a card
