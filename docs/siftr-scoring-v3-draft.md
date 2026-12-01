# Siftr: scoring, revised plan

Status: steps 1 to 4 are built and published. Step 5 (Must Do) is not built. This replaces the unbuilt steps in `siftr-scoring.md`.

## Position
Siftr compares bets and exposes assumptions. It does not forecast revenue.

## Why change
- L and XL initiatives can never reach Build Now. The best possible scores are 51 and 42, and Build Now needs 52.
- Money is shown to a precision the inputs cannot support, for example £2.71m a year.
- The annual value total adds initiatives that may claim the same revenue.
- Customer volume sets both money and acquisition, so retention "saves" earn acquisition points.

## Changes

### 1. Lead with the behaviour change
Each initiative states:
- which customers
- what they will do differently
- the measure, today's figure and the target

Example: "Subscribers about to cancel pause instead. Save rate from 0% to 18%."

The existing hypothesis, guardrail and validation step stay.

### 2. Money becomes a band
| Band | Value a year | Points (of 25) |
|---|---|---|
| 1 | Under £50k | 4 |
| 2 | £50k to under £250k | 8 |
| 3 | £250k to under £500k | 13 |
| 4 | £500k to under £1m | 17 |
| 5 | £1m to under £5m | 21 |
| 6 | £5m and over | 25 |

- A team picks the band and writes the assumption behind it.
- An optional helper (customers × value) suggests a band. It never shows an exact figure on the board.
- "Not estimated" is allowed. It scores as band 1, and the initiative shows "Value not estimated: scored as under £50k".
- "Big win" is removed.

### 3. Base points
| Factor | Today | Proposed |
|---|---|---|
| Money | 35 | 25 |
| Engagement and retention | 30 | 35 |
| Strategic fit | 20 | 25 |
| Acquisition | 15 | 15 |

Acquisition is chosen by the team and no longer worked out from volume.

### 4. Gentler effort penalty
Score = base × confidence × risk × reversibility × effort factor.

| Effort | XS | S | M | L | XL |
|---|---|---|---|---|---|
| Factor | 1.00 | 0.95 | 0.90 | 0.82 | 0.75 |
| Best possible score | 100 | 95 | 90 | 82 | 75 |

Thresholds stay: Build Now 52, Defer 34, test gate 35.

The trade-off: small items get less of a head start than today. The chart of value against effort still shows quick wins.

### 5. Board and brief
- Replace the "Annualised Value" card with a count of initiatives missing a behaviour measure.
- Show the band, such as "£1m to £5m", instead of a figure.
- Chart bubble size shows the band.
- The score breakdown and Decision Brief include the assumption.

## Effect on the sample initiatives
Modelled with each sample's current inputs, with bands taken from its current calculated value. Acquisition levels are unchanged here, although teams could now change them.

| Initiative | Today | Proposed |
|---|---|---|
| Dynamic Soft Registration | 41, Defer | 53, Build Now |
| 1-Click Pause and Downgrade | 70, Build Now | 78, Build Now |
| Morning Audio Briefing | 18, Do Not Do | 28, Do Not Do |
| Apple Pay and Google Pay | 61, Build Now | 65, Build Now |
| Topic Alerts | 32, Do Not Do | 39, Defer |
| Licensing Portal | 9, Do Not Do | 14, Do Not Do |

Two verdicts change. Dynamic Soft Registration clears Build Now by one point, so check the thresholds feel right before building.

Four samples fall in band 5 and two in band 4. Bands do not separate similar-sized bets, which is intended.

## Saved data
- Take a copy of saved data before converting it.
- Existing values convert to a suggested band, marked "check".
- Acquisition levels are kept and become editable.
- A notice explains that scores and some verdicts have changed.

## CSV
Import accepts a band or a figure (converted to a band), plus the behaviour fields. Anything missing or converted is flagged, as now.

## Build order
1. Gentler effort penalty (fixes the ceiling on its own)
2. Acquisition set by the team
3. Money bands, board and brief
4. Behaviour change fields and CSV
5. Must Do, with a category and who asked for it

Step 1 alone, with today's base points, also changes scores. Model it before publishing.

## Parked
- ARPU mode and a custom value measure
- Currency setting (revisit with step 3)
- Editable weights and thresholds

## Copy that would need approval
The homepage mentions "real company economics" and CLTV tiers, and the guide inside Siftr describes the formula.

## Decisions
- Band edges in £k: under 50, 50 to 250, 250 to 500, 500 to 1m, 1m to 5m, over 5m.
- A missing behaviour measure is flagged, not required.
- "Not estimated" scores as the lowest band and is flagged.

## Progress
- Step 1 (gentler effort penalty) published.
- Step 2 (acquisition set by the team) published.
- Step 3 (value bands) published. The summary card counts "Value Not Estimated" until step 4 adds behaviour measures. A copy of data from before the conversion is kept in the browser.
- Step 4 (behaviour change fields and CSV) published. The summary card now counts initiatives missing a measure.
