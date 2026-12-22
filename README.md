# Showcount

**42 people said yes. How much food do you order?**

If you run free events, you know the problem. Everyone says they're coming, a bunch of them don't, and you either throw out pizza or run out of it. Showcount takes your RSVPs, works out how many people will probably show up, and gives you an order.

![The order screen: 42 said yes, order for 30](docs/images/order.png)

## How it works

1. Share a link. People RSVP with a name and a meal choice, no account.
2. Before your order deadline, everyone gets one question on the same link: still coming?
3. You see a range ("17 to 32 people") and a suggested order. You set how bad running out would be, because that's your call and not the app's.
4. Tap people in at the door. The next forecast learns from it.

After every event it scores itself against the obvious alternative, ordering for everyone who said yes.

## Why I built this

I went through 47 PM internship postings before picking an idea. Most of them ask for data analysis, user research and working with other teams, and students mostly show that with a deck. I wanted something where you make a call, find out if you were right, and get better at it. [The research is here](docs/01-research.md), including the 17 ideas I dropped.

My favourite early idea was an app where friends set private budgets for a trip. Then I searched and found at least eight apps doing exactly that, so I let it go.

## Run it

Needs Node 22.13 or newer. There's nothing to install.

```bash
npm start          # http://localhost:8080
npm test           # 16 tests
npm run demo       # builds the demo with made-up people into dist/
npm run simulate   # compares the order rule with simpler rules on invented groups
```

`Dockerfile` and `render.yaml` are there for hosting it.

## What's real and what isn't

| | |
|---|---|
| **Real** | The app, the tests, the job postings, and the published no-show rates it starts from |
| **Simulated** | Everyone in the demo, its results, and `npm run simulate` |
| **My guesses** | How often maybes, confirmed people and silent people show up. Real events will replace these |
| **Not done yet** | Interviews, usability tests and a real event. The [kit is ready](docs/07-user-testing.md) |

## Docs

[Research](docs/01-research.md) · [Strategy](docs/02-strategy.md) · [PRD](docs/03-prd.md) · [Metrics and A/B test](docs/04-metrics.md) · [Architecture](docs/05-architecture.md) · [Decisions](docs/06-decisions.md) · [User testing](docs/07-user-testing.md)

I picked the direction and Claude, an AI assistant from Anthropic, did much of the research, code and writing with me. MIT licence.
