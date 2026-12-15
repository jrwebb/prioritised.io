# Why Siftr: decide what’s worth shipping

Think slow, then ship fast.

### Code is cheap, attention is scarce

For two decades, product prioritisation frameworks were built around a key constraint: engineering hours were scarce and expensive. When you only had four developers for a quarter, every feature had to earn its place.

That constraint is disappearing. With AI coding agents collapsing build times from weeks to an afternoon, *"We can just ship it and see"* has become the default excuse to skip product rigour.

Yet even when code is nearly free, **customer attention, interface coherence, and clean A/B learning windows remain finite.** Every unnecessary feature adds cognitive load for users, creates maintenance drag, and muddies your analytics. Without a deliberate filter, fast-moving teams end up shipping "feature soup".

Enter [**Siftr**](https://prioritised.io/siftr), a lightweight "sounding board" built to help product builders decide what actually deserves live customer traffic.

### How Siftr works: a 15-minute decision loop

Siftr works in your browser with no login needed. You can import bets from a CSV and copy the Decision Brief as Markdown. Designed for small-batch curation (6 to 20 competing bets) rather than 300-ticket grooming, it moves through five steps:

1. **Say what matters:** Anchor the session in reality: target customers, up to three core needs, up to three product gaps, up to three business goals, and three or four **Even/Over statements** (explicit strategic trade-offs).

2. **Add your bets:** Define each bet's expected *customer behaviour change*, relative impact (small, medium, or large compared against other bets), and leap-of-faith assumption (*"What has to be true?"*). Tag your evidence tier, effort, a **guardrail metric** (the number that must not get worse), and whether it is a **one-way door** (hard to undo, such as pricing or public commitments).

3. **See the trade-offs:** Siftr plots your bets on a trade-off map of impact against effort, groups them using transparent, human-readable logic ("rules you can read out") and asks awkward challenge questions to expose weak spots.

4. **Settle close calls:** When two bets compete for the same goal or sit in the same group, Siftr forces a head-to-head comparison, using your Even/Over statements to break the tie.

5. **Decision Brief:** Copy a clean Markdown summary capturing your rationale, guardrail metrics, and next validation steps.

### How Siftr compares to classic frameworks

Siftr bridges classic product models by compressing strategy and discovery into a rapid pre-delivery gate:

| Framework / tool | Altitude | Primary job | Where Siftr differs | 
| ----- | ----- | ----- | ----- | 
| **Even/Over statements** | Strategy (quarterly) | Sets top-down guardrails when two good options collide. | **Siftr operationalises them.** It links to an [Even/Over guide](https://prioritised.io/guides/even-over-statements/) and applies your statements to settle pairwise tie-breakers. | 
| **Opportunity solution trees (OST)** | Discovery (continuous) | Maps customer problems to desired business outcomes. | **Siftr compresses the tree.** Step 1 captures the top (needs, gaps, goals) and Step 2 captures the bottom (bets, assumptions, tests) for fast filtering. | 
| **RICE scoring** | Delivery (sprint) | Ranks a backlog via `Reach × Impact × Confidence ÷ Effort`. | **Siftr rejects pseudo-math.** It replaces inflated decimals with relative sizing, evidence tiers, and guardrail metrics. | 

### Why it matters (and when to use it)

Siftr fixes four common product traps: it kills spreadsheet "pseudo-math", keeps Even/Over statements alive past kickoff decks, asks for a lean discovery test on risky or irreversible bets, and runs in your browser with no install or security approvals.

**Turn to Siftr when:**

* You are running a **monthly or quarterly bet-filtering session** (6 to 20 candidate initiatives).

* Stakeholders are pushing **"AI-speed" features** that threaten UX clutter or retention.

* You need to enforce **Even/Over trade-offs** or evaluate **one-way door decisions** (such as pricing or billing changes).

**Skip Siftr when:**

* You need a **multi-user system of record** to track hundreds of sprint tickets (stick to Linear or Jira).

* You are in **early 0-to-1 generative discovery** mapping raw customer interviews across broad problem spaces (use an opportunity solution tree first).

### Bringing deliberate friction back

Anyone can ship fast now. In an era where AI accelerates execution, great product teams differentiate themselves by what they *refuse* to put in front of customers. Start your own in Siftr with your top eight backlog bets for 15 minutes with your team, and see which ones survive an Even/Over tie-breaker.