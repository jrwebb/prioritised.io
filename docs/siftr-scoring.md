# Siftr: value measures and defensible scoring

Status: step 1 of the build order is built and published. The rest is a draft.

## Goal
A team whose business does not match a template can still set Siftr up, and can explain why one initiative ranks above another.

## Problems with scoring today
- Money is scored on a fixed log scale. £10m of annual value earns about 7 points more than £100k, before multipliers.
- Evidence confidence applies to the money, then again to the whole score.
- Weights and verdict thresholds are fixed and not shown.
- Money assumes new customers with a lifetime value, in pounds.

## 1. Value measure
One setting per workspace, so initiatives are compared like with like. Measures cannot be mixed, because lifetime value and annual run-rate do not compare fairly. A per-initiative custom figure will be considered only if users ask.

| Measure | Inputs per initiative | Annual value |
|---|---|---|
| CLTV (default) | New customers a month, tier CLTV | customers × CLTV × 12 |
| ARPU | New customers a month, tier annual ARPU | customers × ARPU × 12 |
| Custom (named by the team, e.g. cost saved) | Annual figure | as entered |

- CLTV gives the lifetime value of a year's intake. ARPU gives the annual run-rate after a year of intake, not first-year revenue. Labels must say which.
- In ARPU mode an initiative can instead target existing customers: customers affected × change in monthly ARPU × 12. This covers pricing and upsell.
- Tiers hold a CLTV and an ARPU separately. Switching measure never reuses one as the other; a missing figure is flagged.
- Currency is a setting: £ (default), $, €.

## 2. Score
Base points out of 100:

| Factor | Default weight | Points |
|---|---|---|
| Money | 35 | weight × √(annual value ÷ big win), capped at the weight |
| Acquisition | 15 | weight × level ÷ 5 |
| Engagement and retention | 30 | weight × level ÷ 5 |
| Strategic fit | 20 | weight × level ÷ 5 |

Score = base × confidence ÷ effort^0.65 × risk × reversibility.

- **Big win** is a figure the team sets: the annual value that would earn full money points. Default for the publishing template: £1m.
- Confidence applies once to the score. The "confidence-adjusted" value shown on screen stays.
- Weights are editable and must total 100.
- The acquisition level is always worked out from the monthly number, so the two cannot disagree. This also applies to CSV import. (Replaced: see `siftr-scoring-v3-draft.md`. The team now sets the level.)
- Customer volume counts in both acquisition and money. Acquisition keeps a smaller weight of its own for its strategic value; teams can raise it or set it to zero.
- Verdict thresholds (Build Now 52, Defer 34, test gate 35) become editable, with the same defaults.

### Effect on the sample initiatives
Big win £1m, default weights.

| Initiative | Today | Proposed | Verdict |
|---|---|---|---|
| Dynamic Soft Registration | 38 | 41 | Defer |
| 1-Click Pause and Downgrade | 59 | 70 | Build Now |
| Morning Audio Briefing | 15 | 18 | Do Not Do |
| Apple Pay and Google Pay | 58 | 61 | Build Now |
| Topic Alerts | 26 | 32 | Do Not Do |
| Licensing Portal | 8 | 9 | Do Not Do |

No sample verdict changes, though Topic Alerts moves to within 2 points of Defer. Teams' own saved scores may change, including verdicts near a threshold.

Five of the six samples are worth over £900k, so £1m barely separates them on money. At £3m the verdicts are also unchanged. The setting needs guidance: use the largest annual value you would realistically expect from one initiative.

## 3. Score breakdown
Opening a score shows each factor's points, the base total, then each multiplier and the result. The Decision Brief includes the same lines. It also shows how far the score is from the next verdict.

## 4. Must do
A flag for legal, security or contractual work, with a reason and a deadline.
- Verdict shows "Must Do" in place of the score-based verdict, listed above ranked items.
- The score is still calculated and visible.
- Needs a verdict marker added to `design.md`.

## 5. Templates and import
- Templates set labels, tiers, value measure, big win and weights.
- First visit keeps the publishing samples. A "Start from blank" option sits next to the templates.
- CSV import recognises ARPU, value and must-do columns.

## Saved data
Existing browser data loads as CLTV in £, with the default weights. The first load after release says that scoring has changed. Data stays in the browser.

## Build order
1. New score and breakdown (built, including a "big win" setting; fitness defaults to £10m, SaaS and marketplace to £3m)
2. Value measure and currency
3. Editable weights and thresholds
4. Must do
5. Templates and CSV

## Copy
The homepage and the in-app guide name CLTV and subscribers. Wording changes need approval before editing.
