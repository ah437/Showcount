<a href="https://ah437.github.io/Showcount/"><img src="docs/images/hero.png" alt="42 said yes. Order for 30. Showcount tells you how much food to get when you don't know who'll actually show up." width="100%"></a>

<p align="center">
  <b><a href="https://ah437.github.io/Showcount/">Try it in your browser</a></b> &nbsp;·&nbsp;
  <a href="https://ah437.github.io/Showcount/#x-event">Play through an event</a> &nbsp;·&nbsp;
  <a href="docs/README.md">Docs</a> &nbsp;·&nbsp;
  <a href="https://github.com/ah437/Showcount/actions/workflows/ci.yml"><img src="https://github.com/ah437/Showcount/actions/workflows/ci.yml/badge.svg" alt="Tests" align="center"></a>
</p>

In 2026, 84 people signed up for a free event run by 37signals, and [38 came](https://meetings.skift.com/2026/09/02/the-100-experiment-that-slashed-no-show-rates-to-just-10/). That number stuck with me, because someone had to order for that room.

It's not a one-off. At small free events, [about 37% of people don't show](https://web.pheedloop.com/blog/event-data-lab-report-5), and it swings a lot from one night to the next. So whoever's organizing takes the number of yeses, knocks some off, adds a bit back "just in case", and hopes. You end up with a stack of cold pizza or a line of people looking at empty boxes.

Showcount does that guess properly.

<img src="docs/images/quick-count.gif" alt="Typing 42 yeses gives an order of 13 pizzas. Adding two past events narrows the range and drops it to 11." width="100%">

**Type two numbers, get an order.** No sign-up. Add what happened last time, even from memory, and the range tightens up as it learns your crowd.

**Decide how bad running out is.** Every catering guide tells you to add 10% or so. That's really a guess about how much you'd mind running out, made by someone who sells food. Here you set it with a slider.

**Bring the list you've got.** Drop in a CSV from Luma, Partiful or Google Forms, or paste names from the group chat. You don't have to move your event anywhere.

## Then run the whole night

<img src="docs/images/event.gif" alt="An example event from RSVPs to asking who's still coming, locking the order, tapping people in and seeing the score" width="100%">

Ask who's still coming, lock the order, and copy a message you can send straight to the restaurant ("10 large pizzas: 5 regular, 1 vegan, 2 halal, 2 vegetarian"). Tap people in at the door. When it's over, Showcount tells you if its number was any good, and the next one gets better.

<img src="docs/images/phones.png" alt="Showcount on three phones: the quick count, a guest being asked if they want a plate, and the door list" width="100%">

## It grades itself

<img src="docs/images/results.png" alt="The results page for a made-up group: the forecast range, the order and the real turnout for each event" width="100%">

The page above is a made-up group, so it shows how the scoring works and not how good Showcount is. I haven't run it at a real event yet. That's next.

Every chart has a "See the SQL" button, and what it shows is the exact query that drew it.

## Calls I went back and forth on

- **A range, not one number.** "27 people" looks smarter, and it's wrong most nights.
- **It works next to Luma and Partiful, not against them.** Version one had its own RSVP page and nothing else. That meant asking people to move their event just to find out how many pizzas to get, which nobody would do.
- **No deposits.** Charging people is the surest way to get them to show up. It also keeps out the people free events are for.
- **No AI.** The hard part is arithmetic, and you should be able to check it.
- **I threw out my first success metric.** It said a good order leaves less than 20% extra. But if you've told the app that running out would be a disaster, leaving extra is the whole point. [The rest are here](docs/decisions.md).

## How it's built

TypeScript all the way through: React in front, Fastify behind, Postgres underneath. The fun part is that the website version runs [Postgres inside your browser](https://pglite.dev), so it has no server at all and your guest list never leaves your device. The hosted version runs the same rules and the same SQL on a normal Postgres server, and adds links guests can answer from their own phones.

```bash
npm install
npm run dev                      # the browser version
npm run build && npm start       # the hosted version, on localhost:8080
docker compose up --build        # hosted, with a real Postgres server
npm test                         # rules, imports and API
```

There are also browser tests that click through every main flow on a computer and a phone size, and check accessibility as they go. [Why this stack](docs/architecture.md), and [how the forecast works](docs/forecast.md).

## What I learned, and what's next

I'd assumed the maths would be the hard part. It wasn't. The hard part was the first event, when the app knows nothing about you and its range is so wide it's barely useful. Letting people add past events from memory fixed more than any change to the formula did.

Next up: talk to six people who order food for events, then try it at a real one. The [plan's written](docs/testing-with-people.md), including what would make me stop. After that, probably reminders. The [roadmap](docs/roadmap.md) has the order and why.

<sub>Designed and built with Claude, an AI assistant. MIT licence.</sub>
