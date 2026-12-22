# Metrics and the A/B test

**There are no real users yet, so there are no results.** The demo's numbers are invented and labelled.

## Main measure

**Orders that beat ordering for every yes.** Count wasted plates, plus people who went without times the weight the organizer chose. Lower than the usual approach is a win.

Why this one: more events or RSVPs can grow while the advice stays bad. This only moves when an order was better than what people do today. I changed it once already ([decision 7](06-decisions.md)).

| | Metric | Target | Now |
|---|---|---|---|
| **Main** | Orders that beat ordering for every yes | 8 of the first 10 | No data |
| **Guardrail** | People who went without food | No more than 1 in 4 events | No data |
| **Trust** | Turnout inside the forecast range | About 8 in 10 | No data |
| **Activation** | Groups that lock an order for their first event | 6 in 10 | No data |
| **Retention** | Groups that create a second event within 60 days | 5 in 10 | No data |
| **Quality** | Guests who answer the check | 5 in 10 | No data |

Targets are my starting points, not benchmarks. The trust one also catches ranges that are too wide: if 10 of 10 land inside, the range is hiding behind itself.

## What's recorded

`club_created`, `event_created`, `invite_viewed`, `rsvp_going`, `rsvp_maybe`, `rsvp_no`, `rsvp_changed`, `check_sent`, `check_yes`, `check_no`, `order_locked_as_suggested`, `order_locked_changed`, `checked_in`, `event_closed`. Each has a time, group and event, and a guest where there is one. No device or location data. Sample groups never count.

**Funnel:** event created → 5 or more yeses → check sent → order locked in time → event closed.
**Retention** is by group, and only means something over a school term, since clubs don't meet daily.

The [Results page](images/results.png) shows a group its own numbers. [queries.sql](queries.sql) asks the same of the whole database, and a test makes sure the two agree.

## The A/B test

**Question:** which wording gets answers people actually keep?

| | A | B |
|---|---|---|
| Asks | Are you still coming? | Should we order you a plate? |
| Buttons | Yes, I'm coming / I can't make it | Yes, save me a plate / No, give mine away |

**Hypothesis:** B does better, because giving up a plate is easier than letting someone down.

- **Who:** guests who said yes or maybe before the check. Each guest is put in A or B by a hash of their ID, so both versions face the same night at every event.
- **Main result:** share who answer in time **and** do what they said. Not answering counts as a miss, so a version can't win by getting only keen people to reply.
- **Size:** 170 per version, to spot a jump from 50% to 65% (5% significance, 80% power). The 50% is a guess.
- **When to stop:** at 170 each. No peeking for a winner.
- **Guardrail:** if B gets more people to drop out who would have come, stop. Compare turnout between versions.
- **Decide:** if the whole interval is above zero, ship B. If it's not, keep A, since it's plainer.

At about 45 guests an event, that's 8 events. A single club may need a whole year, so this needs several groups. Until then the app says "Too early to call".

**Known weakness:** friends talk, so some people may hear both wordings.

## Does the order rule work? (simulated)

`npm run simulate` runs 2,400 invented events per row. Cost is average waste plus shortage in dollars, with one hungry guest counting as three wasted plates.

| Invented world | Showcount | Order for every yes | Minus 28%, plus 10% | Half the yeses | Turnout in range, by event 6 |
|---|---:|---:|---:|---:|---:|
| Groups behave as assumed | **$42** | $84 | $59 | $106 | 86% |
| Everyone flakier | **$49** | $116 | $81 | $74 | 82% |
| Everyone more reliable | **$37** | $54 | $48 | $155 | 85% |
| Nights vary twice as much | **$64** | $86 | $67 | $118 | **63%** |

Three honest points:
- The first row is a home game, since the invented groups follow the model's own assumptions.
- When nights are wilder than I assumed, the lead almost disappears and the range is too confident.
- Showcount ran short in 16% to 33% of these events. Ordering for every yes never did. If running out is unthinkable, turn the slider up.
