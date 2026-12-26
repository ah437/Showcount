# Showcount

<a href="https://ah437.github.io/Showcount/"><img src="docs/images/hero.gif" alt="Showcount in one picture. 42 people said yes, about 23 will probably come, so it says to order for 30: a stack of 10 pizzas, not 14." width="100%"></a>

[![Tests](https://github.com/ah437/Showcount/actions/workflows/ci.yml/badge.svg)](https://github.com/ah437/Showcount/actions/workflows/ci.yml)

Showcount is a web app that helps you figure out how much food to order for a free event. You type in how many people said yes, and it estimates how many will actually come and what to order.

**[Try it here](https://ah437.github.io/Showcount/)** (no account needed), or [click through an example event](https://ah437.github.io/Showcount/#x-event).

## Why I made it

At events at my university, I kept seeing student groups order food from the RSVP count and get it wrong. Sometimes there were piles of leftovers. Other times people went without.

Before building anything, I talked to about four or five members from each of three student clubs. They told me they'd ordered the wrong amount before. They also had past turnouts logged and wanted to use them, which is why you can add past events.

Before writing any code, I worked out the attendance and ordering calculations by hand to test the idea.

If 42 people say they're coming to your club's pizza night, 42 people are not going to come. At small free events [around 37% of people who sign up don't show](https://web.pheedloop.com/blog/event-data-lab-report-5). So whoever is ordering either buys for everyone and throws a bunch out, or guesses a lower number and hopes it's enough. I wanted something better than guessing.

## How to use it

1. Enter how many people said yes, and how many said maybe.
2. It gives you an order, plus a range for how many people will probably come.
3. After the event, enter how many people actually came. It uses that to make a better guess next time.

<img src="docs/images/start.gif" alt="Typing 42 yeses and 9 maybes. Showcount says to order 13 large pizzas" width="100%">

## Features

**Past events.** Every group is different, so you can add how your old events went, even if you only roughly remember the numbers. In this example, adding two of them drops the order from 13 pizzas to 11.

<img src="docs/images/past.gif" alt="Adding two past events. The order drops from 13 pizzas to 11" width="100%">

**A slider for how bad running out would be.** Running out of chips isn't a big deal, but running out of dinner is. The higher you set it, the more extra food it orders.

<img src="docs/images/slider.gif" alt="Moving the slider up and down changes how many plates are ordered" width="100%">

**Guest list import.** You can paste names from a group chat or upload a file from Luma, Partiful or Google Forms. If it can't understand someone's answer, it puts them down as a maybe and shows you the line so you can fix it.

<img src="docs/images/list.gif" alt="Pasting messy names and getting five yeses, two maybes and one no" width="100%">

**Asking guests again.** The day before you order, guests can get one question asking if they're still coming. In the example this took the order from 39 plates to 30.

<img src="docs/images/ask.gif" alt="After guests answer, the order drops from 39 plates to 30" width="100%">

**Check-in at the door.** You tap people's names as they arrive and it keeps track of how much food is left.

<table>
<tr>
<td width="50%">What guests see<br><br><img src="docs/images/guest.gif" alt="A guest saves a plate, then gives it up"></td>
<td width="50%">What you see at the door<br><br><img src="docs/images/door.gif" alt="Tapping names on a phone as people arrive"></td>
</tr>
</table>

**A message for the restaurant.** Once you lock the order, it writes out a message you can copy, with the food split up by dietary needs.

<img src="docs/images/order.gif" alt="Locking the order, then copying a message for the restaurant" width="100%">

**Results.** After each event you can compare the prediction to who really came, and say whether the amount of food felt right.

<img src="docs/images/results.gif" alt="The results page: past forecasts against real turnout, and the SQL behind a chart" width="100%">

## How the prediction works

Each answer gets a starting chance of showing up. For a yes at a small event it's 63%, which comes from real check-in data. For a maybe it's 30%, which is my own guess for now. If you've added past events, it adjusts those chances to fit your group.

From there it works out how likely every possible turnout is, then tries different order sizes. It picks the one with the best balance between wasted food and people going without, based on where you set the slider. This is a known problem in statistics called the newsvendor problem.

The longer explanation is in [docs/forecast.md](docs/forecast.md).

## Does it actually work?

In simulations, yes. Across 2,400 made-up events, Showcount's orders cost about half as much in waste and shortages as ordering for everyone who said yes ($42 vs. $84 per event). It still came out ahead when I made groups flakier or more reliable than I'd assumed.

**A made-up example:** 100 people say yes. Your last two events had 63 of 100 and 57 of 90 show up. Showcount expects around 65 people, probably between 41 and 83, and says to order 25 large pizzas instead of the 34 it would take to feed everyone.

The lead shrinks when turnout is much more random than I assumed, and it ran short more often than ordering for everyone. It doesn't know about things like weather or exams either, so you still have to use some judgment. The next step is testing it at a real event. The full results are in [docs/forecast.md](docs/forecast.md#does-it-work).

## Tech

- **TypeScript** for everything, so the prediction code is only written once
- **React** and **Vite** for the frontend
- **PostgreSQL** for storing events and calculating the results
- **Fastify** for the server, if you host it yourself

The online demo doesn't have a server. It runs Postgres inside your browser using [PGlite](https://pglite.dev), so your guest list stays on your device. You need the hosted version if you want guests to answer from their own phones.

### Running it

You'll need Node 22.18 or newer.

```bash
npm install
npm run dev                  # browser version
npm run build && npm start   # hosted version, on localhost:8080
npm test
```

The hosted version can also connect to Metabase and Amplitude, but both are optional and neither gets guest names. Setup is in [docs/running-it.md](docs/running-it.md).

## My role

I came up with the idea and ran it as the product owner. I decided what it should do, how it should weigh wasted food against running out, and what to leave out. I used Claude, an AI assistant, to turn those decisions into code.

The hardest part was that predicting the average turnout isn't enough, because one night can be very different from the next. That's why Showcount gives a range, and why the slider lets you decide how careful to be.

## What I learned

I expected the math to be the hard part, but it was harder to deal with a group's first event, when there's no history to go on. Letting people add old events from memory helped more than any change I made to the formula.

I also learned not to trust clean test data. My guest list reader passed all its tests while it was still counting "can't, sorry" as a yes.

And I dropped a feature I was sure about. I was going to make remembered events count less than ones you'd properly counted, but when I simulated it, it usually made the predictions worse. That one is written up in [docs/decisions.md](docs/decisions.md).

## What's next

I want to do six longer interviews with people who order food for events, then try it at a real one. If it turns out people don't really mind having leftovers, [I'll probably stop there](docs/discovery.md#when-id-stop).

## More docs

- [Architecture](docs/architecture.md): the stack and why I picked it
- [Guest lists](docs/prd-guest-lists.md): how the list reader works and how accurate it is
- [Sprint 3](docs/sprint-3.md) and the [backlog](docs/backlog.md): how I planned the work
- [Metrics](docs/metrics.md) and the [release plan](docs/release.md)
- [Everything else](docs/README.md)

Designed and built with Claude, an AI assistant. MIT licence.
