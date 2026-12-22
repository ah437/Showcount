# Strategy

## The problem

Someone ordering food for a free event has to commit to a number a day or two early. The only number they have is how many people clicked yes, and that number is usually wrong. PheedLoop's data puts the median no-show rate for free events with 10 to 49 people [near 37%](https://web.pheedloop.com/blog/event-data-lab-report-5), and it varies a lot from event to event. A rule like "order for half" isn't safe either.

I haven't found data on how much food student events waste, or what it costs. That's a gap for the interviews to fill.

## Who it's for

These are **starting personas, not research findings**. I wrote them to decide who to talk to first.

| | Main: Nadia, club events lead | Second: Marcus, community meetup host | Guest: Theo |
|---|---|---|---|
| Situation | Runs a few free events a term with club money | Hosts a monthly meetup with a sponsor paying | Says yes in the group chat, decides that afternoon |
| Wants | Nobody goes hungry, and no bin full of pizza | To tell the sponsor how many came | To not feel guilty about changing plans |
| Today | Counts yeses, takes some off, hopes | Uses Luma or Eventbrite, then guesses | Says nothing |
| Would drop it if | Guests need an account | It doesn't work beside his current tool | It takes more than a few seconds |

Not for: paid conferences, weddings, or caterers. Their no-show patterns and stakes are different.

## Journey today (hypothesis)

| Moment | What happens | Where it hurts | What Showcount does |
|---|---|---|---|
| Two weeks out | Posts a sign-up form | Yes is free to click | Same effort, one link |
| Two days out | "Still coming?" in the chat | Few answer, and it feels like nagging | One question on each guest's link |
| **Order deadline** | Guesses a number | **The worst moment: money, and no way to know** | A range, an order, and the odds |
| At the door | Too busy to count | Never learns the real turnout | Tap-to-arrive list |
| After | Remembers "it was fine" | Next guess is no better | Scores the order and updates the forecast |

## What's already out there

From public pages in December 2026. I haven't tested these products, so "not seen" means I didn't find it.

| | Good at | Forecast | Says how much to order | Prices being wrong |
|---|---|---|---|---|
| Luma, Partiful, Eventbrite | Invites and RSVPs | Not seen | Not seen | Not seen |
| [Vantage Events](https://vantageevents.app/) | Full event tool; claims forecasts within 3% | Yes, with a range | Not seen | Not seen |
| [Who's In](https://whos-in.app/tools/attendance-predictor), [Ticket Fairy](https://www.ticketfairy.com/tools/no-show-rate-estimator) | Quick free calculators | From averages | Not seen | Not seen |
| [Evant](https://www.evant.app/rsvp-calculator) | Simple and clear | From averages | Turnout plus 10% | No, same buffer for everyone |
| Spreadsheet and gut feel | Free, flexible | No | You decide | In your head |

**Forecasting attendance isn't new, and I don't claim it is.** The opening is the step after: turning an uncertain range into one order, with the organizer choosing how much a hungry guest matters.

## Vision, position, promise

- **Vision:** nobody has to guess how many people will come.
- **Position:** for people who feed a crowd at free events, Showcount turns RSVPs into an order and gets better each time. RSVP tools count clicks.
- **Promise:** order with your eyes open.

## Goals for the first three months of real use

| Goal | Target | Now |
|---|---|---|
| Learn if the problem is real | 6 organizer interviews | 0 |
| Learn if the forecast is any good | 10 closed events, 5 groups | 0 |
| Learn if they come back | 3 of 5 groups run a second event | 0 |

**I'd stop or change course if** organizers say wasted food doesn't bother them, or if ranges for the third event onward are still too wide to change an order.

## What goes in the first version

RICE, with my own estimates. Reach is groups out of 10. Score is reach × impact × confidence ÷ effort in days.

| Feature | Reach | Impact | Confidence | Effort | Score | Call |
|---|---:|---:|---:|---:|---:|---|
| "How bad is running out?" slider | 10 | 2 | 60% | 0.5 | 24.0 | In |
| Door list | 10 | 2 | 90% | 1 | 18.0 | In |
| Order from a turnout range | 10 | 3 | 80% | 2 | 12.0 | In |
| Meal counts | 8 | 1 | 70% | 0.5 | 11.2 | In |
| Learning from past events | 6 | 3 | 70% | 1.5 | 8.4 | In |
| "Still coming?" check | 10 | 2 | 50% | 1.5 | 6.7 | In |
| Results page | 6 | 2 | 80% | 1.5 | 6.4 | In |
| Text or email reminders | 10 | 2 | 50% | 4 | 2.5 | Next, if few people answer the check |
| Calendar sync | 5 | 0.5 | 50% | 2 | 0.6 | Later |
| Refundable deposits | 3 | 2 | 40% | 5 | 0.5 | No: changes who feels welcome |
| Accounts and passwords | 4 | 0.5 | 80% | 3 | 0.5 | No: a private link is enough |
| Weather in the forecast | 10 | 0.5 | 20% | 3 | 0.3 | No: no data to support it |
| Order straight from a caterer | 2 | 2 | 20% | 8 | 0.1 | No |

Learning ranks below meal counts on score. I'd still protect it first if time ran out, because without it this is one more calculator.

## Roadmap

| Now | Next | Later |
|---|---|---|
| Six interviews and one real event | Reminders, if answers to the check are low | Import RSVPs from Luma or Eventbrite |
| Put the server online | Replace guessed rates with measured ones | Shared history for groups with new leaders every year |
| Fix what the first event breaks | Undo for a wrongly closed event | Venue or caterer view, if someone asks for it |

## Business model (hypothesis)

Free for student and volunteer groups, since they have little money and give the product its data. The people who might pay are those who feed crowds often: campus catering, co-working spaces, companies that run regular free events. I have no evidence on price. The first test is asking five of them what a wrong headcount cost them last month.
