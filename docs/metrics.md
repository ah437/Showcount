[Docs](README.md) / **Metrics**

# Metrics

**There are no real numbers yet.** Everything in the example is made up, and example groups are left out of every total.

## The one that matters

**Orders that beat feeding every yes.** Count the wasted plates. Add the people who went without, times however bad the organizer said that was. If that's lower than it would've been by ordering for everyone who said yes, the order was better.

More events, more RSVPs and more visits can all go up while the advice stays bad. This only goes up if the advice is good. It's defined once, in the [`event_score` view](../db/schema.sql), and everything reads it from there.

| | Aim for | What it's really telling me |
|---|---|---|
| **Orders that beat feeding every yes** | 8 of the first 10 | Is this better than what people do now? |
| **Events where someone went without** | 1 in 4 at most | Are we saving money by letting people go hungry? |
| **Turnouts inside the range** | About 8 in 10 | Can the range be trusted? 10 in 10 is bad too, since it means the range is too wide |
| **Suggested orders taken as they are** | No target | Do people believe it? If they always add two pizzas, the slider is starting too low |
| **Groups back within 60 days** | Half | Was it worth it the second time? |

The targets are where I'd start, not industry numbers. Coming back is measured in months because clubs don't meet every day, so daily or weekly actives would say nothing.

Things get recorded when they happen: group made, event made, guests added, RSVP, check sent, answer given, order locked, person checked in, event closed. No devices, no locations, no tracking across sites. The browser version records to your own browser only, so for that one I'll never know.

## The A/B test

**Question:** which wording gets answers people stick to?

| A | B |
|---|---|
| Are you still coming? | Should we order you a plate? |

**The hunch:** B wins, because giving up a plate is easier than letting someone down.

There's some reason to think wording matters. In a UK hospital trial, adding what a missed appointment costs [cut no-shows from 11.1% to 8.4%](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4569397/). There's also reason for doubt: [a later attempt to repeat it](https://inudgeyou.com/en/news-about-nudging-and-behavioural-insights/sms-reminders-missed-hospital-appointments/) found no effect. So it's a real question.

| | |
|---|---|
| **Who** | Everyone who said yes or maybe before the check goes out. Half get each |
| **Same night, same weather** | Both versions run at every event, so a rainy Tuesday hits both |
| **What counts** | They answered in time, then did what they said. Silence is a miss, or a version could win by scaring off everyone but the keen |
| **How many** | 170 per version, to spot a jump from 50% to 65% (5% significance, 80% power) |
| **When to look** | At 170 each. Until then the page says "Too early to call" |
| **Sanity check** | If the split isn't close to even, the page says the test is broken and won't name a winner |
| **What I'd do** | Clearly better: ship B. Not clear: keep A, it's plainer |

At about 45 guests a night, that's eight events or so. One club might need a year, so this needs a few groups.

**Where it's weak:** friends talk, so some people will hear both.
