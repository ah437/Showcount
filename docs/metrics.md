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

The targets are where I'd start, not industry numbers.

## Seeing it

There's a **Product health** page for this, linked at the bottom of the app. In the browser version it shows 80 groups I made up, so there's something to look at. On a hosted one it shows your own.

<img src="images/health.gif" alt="The product health page: the main number, how far new groups get, and which groups come back, using made-up groups" width="100%">

**How I'd read it.** These are the made-up numbers, but this is the thinking.

| What it shows | What I'd do |
|---|---|
| 126 of 143 orders beat feeding every yes, and 20 ran short | Fine. That's 14% short, and I'd stop at 25% |
| 80 groups start, 65 lock an order, 34 do it again | The big drop is after the first score, at 62. So I'd work on the reason to return, not the sign-up |
| With the slider at 3 to 5, "too much" beats "too little" 32 to 12 | The slider might start too high. That's the reason the [hint](sprint-3.md) exists |

### Getting started

A group is up and running once it's **locked an order and said how many came**. Making an event isn't enough, because nothing's been learned until there's a real turnout to compare.

### Coming back

Groups are lined up by the month of their first event, and then I look at who ran another one or two or three months later. Clubs don't meet every day, so months are the honest unit.

## What I don't track

| | Why not |
|---|---|
| **Daily or monthly active users** | A club that orders well once a month is a perfect customer. Opening the app daily would mean something's wrong |
| **NPS, "would you recommend us?"** | "How did the amount feel?" is about something that just happened, and I can act on it |
| **Cost to win a customer, lifetime value** | Nobody pays. Filling those in would be fiction |
| **Time in the app** | Less is better |

Things get recorded when they happen: group made, event made, guests added, RSVP, check sent, answer given, order locked, person checked in, event closed. No devices, no locations, no tracking across sites. If you host it, you can [send those to Amplitude or look at them in Metabase](running-it.md#seeing-whats-going-on), without names. The browser version records to your own browser only, so for that one I'll never know.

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
