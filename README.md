# Showcount

Web app that estimates how many people will actually show up to a free event, and how much food to order.

[Try it here](https://ah437.github.io/Showcount/) (no account needed) | [Example event](https://ah437.github.io/Showcount/#x-event) | [Docs](docs/README.md)

![Typing 42 yeses and 9 maybes. Showcount says to order 13 large pizzas](docs/images/start.gif)

## Why I made it

At events at my university, I kept seeing student groups order food from the RSVP count and get it wrong. Sometimes there were piles of leftovers. Other times people went without.

At small free events, [around 37% of people who sign up don't show](https://web.pheedloop.com/blog/event-data-lab-report-5). Before building anything, I talked to four or five members from each of three student clubs. They told me they'd ordered the wrong amount before, and they had past turnouts logged that they wanted to use. I worked out the math by hand first, then built it.

## What it does

1. You enter how many people said yes and maybe, or paste a guest list from a group chat, Luma, Partiful or Google Forms.
2. It gives you an order, plus a range for how many people will probably come.
3. After the event, you enter how many actually came, and the next guess gets better.

You can also:

- Add old events from memory, so it fits your group from the start.
- Set how bad running out would be. The higher you set it, the more extra it orders.
- Ask guests again the day before you order.
- Check people in at the door and see how much food is left.
- Copy a message for the restaurant, split up by dietary needs.

![Adding two past events. The order drops from 13 pizzas to 11](docs/images/past.gif)

## How the prediction works

Each answer gets a starting chance of showing up. A yes at a small event is 63%, from real check-in data. A maybe is 30%, which is my own guess for now. Past events adjust those chances to fit your group.

Then it works out how likely every turnout is, tries different order sizes, and picks the one with the best balance between wasted food and people going without. In statistics this is called the newsvendor problem. The code is [one file](shared/model.ts), and the longer explanation is in [docs/forecast.md](docs/forecast.md).

## Does it work?

In simulations, yes. It hasn't been tested at a real event yet.

Across 2,400 made-up events, waste and shortages cost about $42 per event, compared to $84 if you order for everyone who said yes. It also came out ahead when I made groups flakier or more reliable than I'd assumed.

Where it falls short:

- It runs out more often than ordering for everyone, in 16% to 33% of the simulated events.
- Most of the lead goes away if turnout is much more random than I assumed.
- It doesn't know about weather or exams, so you still need some judgment.

## Run it

You need Node 22.18 or newer.

```bash
git clone https://github.com/ah437/Showcount.git
cd Showcount
npm install
npm run dev                  # browser version
npm run build && npm start   # hosted version, on localhost:8080
npm test
```

The browser version runs Postgres in the page using [PGlite](https://pglite.dev), so your guest list stays on your device. You need the hosted version if you want guests to answer from their own phones. Setup is in [docs/running-it.md](docs/running-it.md).

## Stack

TypeScript, React, Vite, PostgreSQL and Fastify.

## Layout

```
shared/    prediction, guest list reader and rules, used by both versions
web/       the app
server/    API for the hosted version
db/        schema and the SQL behind the results
scripts/   simulations and reports
tests/     unit, API and browser tests
docs/      everything else
```

## What I learned

- The math wasn't the hard part. A group's first event was, because there's no history to go on. Letting people add old events from memory helped more than any change to the formula.
- Clean test data hides bugs. My guest list reader passed all its tests while still counting "can't, sorry" as a yes.
- I was going to make remembered events count less than counted ones. In simulations that usually made the predictions worse, so I [dropped it](docs/decisions.md).

## Credits

I came up with the idea and decided how it should work. I used Claude, an AI assistant, to write the code. [MIT](LICENSE) licence.
