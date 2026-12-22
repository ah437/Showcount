<a href="https://ah437.github.io/Showcount/"><img src="docs/images/hero.png" alt="42 said yes. Order for 30. How much food to get when you don't know who'll actually show up." width="100%"></a>

<p align="center">
  <b><a href="https://ah437.github.io/Showcount/">Try it</a></b> &nbsp;·&nbsp;
  <a href="https://ah437.github.io/Showcount/#x-event">Play through an event</a> &nbsp;·&nbsp;
  <a href="docs/README.md">How I made the decisions</a> &nbsp;·&nbsp;
  <a href="https://github.com/ah437/Showcount/actions/workflows/ci.yml"><img src="https://github.com/ah437/Showcount/actions/workflows/ci.yml/badge.svg" alt="Tests" align="center"></a>
</p>

You're running a free event. 42 people said yes. How many pizzas do you get?

Order for all 42 and you'll probably throw some out. At small free events, [about 37% of people don't show](https://web.pheedloop.com/blog/event-data-lab-report-5). Order for too few and someone goes hungry.

**Showcount turns your yeses into a food order.** It's for student clubs, meetup hosts, and anyone else who's stood in front of a counter making that number up.

<img src="docs/images/start.gif" alt="Typing 42 yeses and 9 maybes. Showcount says to order 13 large pizzas" width="100%">

1. Type how many people said yes.
2. Get an order, and a range for how many will really come.
3. Afterwards, say how many did. Next time it's a better guess.

No account, nothing to install.

## What it does

### It learns your crowd

Add what happened last time, even from memory. Two past events make the range 10 people narrower here, and save two pizzas.

<img src="docs/images/past.gif" alt="Adding two past events. The order drops from 13 pizzas to 11" width="100%">

### You decide how bad running out is

Most advice says "add 10%". But running out of snacks isn't the same as running out of dinner. Move the slider, and the order moves with it.

<img src="docs/images/slider.gif" alt="Moving the slider up and down changes how many plates are ordered" width="100%">

### It reads the list you've got

Paste names from the group chat, or drop in a file from Luma, Partiful or Google Forms. If it can't tell what someone meant, it asks you. It won't guess yes.

<img src="docs/images/list.gif" alt="Pasting messy names and getting five yeses, two maybes and one no" width="100%">

### It asks who's still coming

Each guest gets one question, a day before you order. Here, the answers took it from 39 plates down to 30.

<img src="docs/images/ask.gif" alt="After guests answer, the order drops from 39 plates to 30" width="100%">

<table>
<tr>
<td width="50%"><b>What guests see</b><br>Two buttons. Changing your mind is fine.<br><br><img src="docs/images/guest.gif" alt="A guest saves a plate, then gives it up"></td>
<td width="50%"><b>What you see at the door</b><br>Tap people in. It knows how much food is left.<br><br><img src="docs/images/door.gif" alt="Tapping names on a phone as people arrive"></td>
</tr>
</table>

### It writes the message to the restaurant

Lock the order and copy it. Whole pizzas, split by who eats what.

<img src="docs/images/order.gif" alt="Locking the order, then copying a message for the restaurant" width="100%">

### It tells you if it was wrong

After every event you see what it said next to who came. And you can say how the amount felt, because 10 leftover plates might be a disaster or exactly what you wanted.

<img src="docs/images/score.gif" alt="20 came and there was food for 30. The organizer says the amount felt about right" width="100%">

Over time that adds up to a track record. Every chart shows the exact query behind it.

<img src="docs/images/results.gif" alt="The results page: past forecasts against real turnout, and the SQL behind a chart" width="100%">

<sub>The example group is made up, so this shows how scoring works, not how good Showcount is. I haven't used it at a real event yet.</sub>

## How I decided what to build

The code's half of it. The other half is what I left out, and why. These are the ones I'd read first:

| | |
|---|---|
| [The feature I killed](docs/decisions.md) | It sounded obviously right. I tested it on 4,000 made-up groups first, and it usually made things worse |
| [Sprint 3](docs/sprint-3.md) | From goal to retro, including the bug that gave pizza to people who'd said no |
| [Backup or reminders?](docs/backlog.md#one-close-call-backup-or-reminders) | Picking the boring one, and the rest of the backlog |
| [One feature, start to finish](docs/prd-guest-lists.md) | What reading a messy list has to do, and how often it gets it right |
| [What I'm still guessing](docs/discovery.md) | Who it's for, what has to be true, and what I'll ask people |
| [One number that matters](docs/metrics.md) | And why I don't count daily users |
| [When it breaks](docs/running-it.md) | What I've practised, including the rollback that didn't work |
| [Getting it to people](docs/release.md) | One club, then five, then everyone. New features go out to 10% first |

## How it's built

**TypeScript** everywhere, so the forecast is written once and used everywhere. **React** draws the screens. **PostgreSQL** keeps the events and does the scoring.

The website version has no server at all. It runs [a real Postgres database inside your browser](https://pglite.dev), so your guest list never leaves your device. There's also a version you can host, with **Fastify** behind it, so guests can answer from their own phones.

```bash
npm install
npm run dev                      # the browser version
npm run build && npm start       # the hosted version, on localhost:8080
npm test
```

If you host it, there's an optional reporting dashboard (**Metabase**) and optional analytics (**Amplitude**), and neither one sees a guest's name.

More on [the stack and why](docs/architecture.md), and [how the forecast works](docs/forecast.md).

## What I learned, and what's next

I thought the maths would be hard. The hard part was the first event, when the app knows nothing about you. Letting people add old events from memory helped more than anything I did to the formula.

I also learned that tidy test data lies to you. My list reader passed all its tests, and it was still counting "can't, sorry" as a yes.

Next is six conversations with people who order food for events, then one real one. If it turns out nobody minds the leftovers, [I'll stop](docs/discovery.md#when-id-stop).

<sub>Designed and built with Claude, an AI assistant. MIT licence.</sub>
