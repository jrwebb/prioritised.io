# Siftr without a score: proposal

Status: the rebuilt Siftr is at `siftr/` on branch `siftr-beta`, not yet pushed. The earlier scored version is kept as an unlinked page at `siftr/alpha/`, tagged `siftr-alpha`. The two keep their data apart.

## Why
Siftr is now more complicated than RICE. RICE is one formula. Siftr has four factors, four multipliers, six value bands and three thresholds. Each part can be explained, but "why did this score 47 and not 52?" is answered with arithmetic, not a reason.

The parts people trust are judgement, not arithmetic: the trade-off map and Even/Overs. This proposal makes those the product.

Siftr becomes a sounding board. It sorts bets by rules you can read out, challenges each one, and helps the team settle close calls with its Even/Overs. It gives directional advice, not a number.

## What changes
| Today | Proposed |
|---|---|
| Score out of 100 and four verdicts | Groups set by readable rules |
| Value a year in £ bands, plus an assumption | Impact: Small, Medium or Large, plus "What has to be true?" |
| Strategic fit 0 to 5 | Linked to one of the team's needs, gaps or goals (already in the mock-up) |
| Acquisition and engagement levels | Folded into the behaviour change and impact |
| Confidence, risk and door as multipliers | Evidence level and two flags that change the advice |
| Ranked table as the main view | Trade-off map as the main view |
| Even Over written from the top two scores | The team's 3 or 4 Even/Overs, used to settle close calls between bets |

## Inputs per initiative
1. **Link:** the need, gap or goal it serves, Must do, or none (as in the mock-up).
2. **Behaviour change:** which customers will do what differently, and the measure (as in the mock-up).
3. **Impact:** Small, Medium or Large, compared with the other bets on the list, not in £.
4. **What has to be true:** one line, e.g. "450 lapsed readers a month take the pause option instead of cancelling". This replaces "Assumption Behind the Band" and becomes the assumption to test.
5. **Evidence:** gut feel, qualitative, analogous, tested.
6. **Effort:** XS to XL.
7. **Flags:** one-way door; high risk (with the guardrail).

### Why relative impact
- £ bands depend on company size, so they need CLTV, ARPU, currency and tier settings. Relative sizing needs none, and suits any business.
- It is honest: most teams can say which bet is bigger, not what it is worth.
- Guard against everything being Large: Siftr says so when more than a third of the list is Large, and asks the team to pick its biggest few.

## Groups
The mock-up's piles stay: Must do, Find out first (strict: gut feel or missing behaviour), Park. Initiatives left to compare are grouped by impact and effort.

Effort counts as small (XS, S), medium (M) or large (L, XL).

| Group | Rule | Advice |
|---|---|---|
| Quick wins | Medium or Large impact, small effort | Do these soon. Check nothing is hiding in the effort. |
| Big bets | Large impact, medium or large effort | Worth it if it is true. Find the thin slice that tests it. |
| Contenders | Medium impact, medium or large effort | These compete with each other. Settle them as close calls. |
| Fill-ins | Small impact, small effort | Fine for spare capacity. Do not let them crowd out bets. |
| Hard to justify | Small impact, medium or large effort | Why now? Shrink it or park it. |

Every placement is one sentence the PM can repeat, e.g. "Big bet: Large impact, L effort, analogous evidence."

Within a group, the order comes only from settled close calls, each with a reason. There are no Up and Down buttons. Siftr does not rank.

## Challenges
Two or three questions under each initiative, from simple rules. Examples:

| When | Siftr asks |
|---|---|
| Large impact, evidence below tested | What is the cheapest test that would prove it? |
| No measure | How will you know it worked? |
| Large effort | What is the thin slice? |
| One-way door, evidence below tested | Can you make it reversible, or test before committing? |
| High risk | Which guardrail would make you stop? |
| Small impact, medium or large effort | Why now? |
| Two initiatives with the same link | Which would you do first? (a close call) |
| "What has to be true" is blank | What would have to be true for this to be worth it? |

Challenges can be dismissed, and the brief records whether each was answered.

## Even/Overs and close calls
- **Even/Overs** are the team's 3 or 4 strategic trade-offs, written in step 1 next to what matters, e.g. "Revenue we keep from loyal subscribers even over volume of new trial starts". "Help me with some Even/Overs" links to the guide at /guides/even-over-statements/ (copy in `docs/copy/even-over-statements.md`).
- **Close calls** are pairs of bets that compete: the same need, gap or goal, or the same group. Siftr shows one at a time and asks "Which would you do first?"
- The team picks, chooses which Even/Over decides it (or none), and edits a draft reason, e.g. "We favour ideas with evidence behind them even over bold new formats: it carries less risk, even though it is more work (L against M)."
- A settled close call puts the first bet above the other within its group. It can be undone.

## Views
1. **Map (main view):** impact against effort, shaded by evidence, flags marked. Groups are areas of the map.
2. **List:** the groups with their advice and challenges, for editing.
3. **Decision Brief:** short on screen: your Even/Overs, then Do first (Must do, Quick wins, the first Contender), Test before committing (Big bets, Find out first) and Later or not at all (other Contenders, Fill-ins, Hard to justify, Parked), each with a one-line reason. The Markdown copy adds close calls and every bet's detail.

## What goes
Score, verdict thresholds, value bands, big win, CLTV and subscriber tiers, monthly volume, acquisition levels, engagement levels, multipliers, the score breakdown, and most of Preferences. Product areas stay as a filter.

## What we give up
A single sortable number and the look of rigour. Some teams like a score because it ends arguments. The argument here is that a score ends arguments by hiding them, and Siftr is more useful bringing them into the open.

## Existing data
Nobody is using Siftr yet, so there is no conversion. The beta starts with the six examples, described the new way.

## Copy
The homepage (`docs/copy/home.md`) talks about pick-lists, value bands and scores, and compares Siftr with RICE. It would need rewriting, with approval.

## Decisions taken in the mock-up
- Three impact sizes. Siftr warns when more than a third of the bets on the map are Large.
- Groups are listed in a fixed order (Quick wins, Big bets, Contenders, Fill-ins, Hard to justify). The team orders bets within a group, and a settled close call puts the first bet above the other.
- The map is a grid of the five groups, not a bubble chart: sizes are words, so bubbles would sit on top of each other.
- Markers are shaded by evidence and ringed in red for high risk.
- Product areas are dropped: the link to a need, gap or goal does that job.
- The draft reason for a close call names both sides, e.g. "Because it carries less risk, even though it is more work (L against M)."
- Up to 100 bets, as in the alpha.

## CSV import
The beta imports from the menu. It matches column headers to the new fields (link, customers, behaviour, impact, evidence, effort and so on), lets the PM change any match, and previews every row before importing. Blank or unreadable values get a visible default, never a silent guess: impact and effort become Medium and M, evidence becomes gut feel, and a link that matches nothing in step 1 is left unlinked (shown in red). Imported bets that lack customers or behaviour land in Find out first, as they would if added by hand. Rows with no name, duplicates and anything over 100 are skipped, and the preview says why. A template can be downloaded. The alpha's score columns are not read.

## Not in the mock-up yet
- Group markers in `design.md` (the beta uses blue and pale blue squares for evidence, red rings for risk, and a pale blue Quick wins area).

## Open questions
1. Should the homepage link to the beta, or should it stay unlisted until it replaces the alpha?
2. Is 100 bets still right? The map reads well up to about 30.
