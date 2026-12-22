[Docs](README.md) / **Design**

# Design

**The idea:** you should know what to order before you've decided whether you trust the app.

## The path

```mermaid
flowchart LR
  A[Type how many said yes] --> B[See an order]
  B --> C{Is it right for you?}
  C -->|Running out would be awful| D[Move the slider]
  C -->|We've done this before| E[Add a past event]
  D --> B
  E --> B
  C -->|Yes| F[Order the food]
  C -->|I want help on the night| G[Add your guest list] --> H[Ask who's coming] --> I[Lock the order] --> J[Door list] --> K[Score]
  K -.->|next time| B
```

You can stop at "Order the food" and never see the rest. Plenty of people should.

## First sketch

<img src="images/wireframes.svg" alt="Five grey phone sketches: RSVP, still coming, the order, door list and score" width="100%">

One screen for each moment of the night, with one big button each. That part lasted.

## What changed

| Version one | Now |
|---|---|
| <img src="images/version-one.png" alt="Version one: a demo event with plain white plates"> | <img src="images/version-two.png" alt="Now: two numbers to type, an order, and plates of pizza"> |
| You landed in the middle of a made-up event | You land on two boxes and an answer |
| Plain dots. Were they people? Seats? | Plates with pizza on. Dashed ones are plates you didn't have to buy |
| "Include 6 vegetarian, 3 vegan, 6 halal" | A message ready to send to the restaurant |

The biggest one is the first. Version one made you set up an event to see if it was any use. The quick answer was buried at step four, so I made it the front page.

## On a phone

Most of the night happens standing up, so every screen has to work one-handed.

<img src="images/phones.png" alt="Three phones: the quick count, a guest being asked if they want a plate, and the door list" width="100%">

## Small things I'm happy with

- **Red means one thing:** someone goes without. It's never used for anything else.
- **The slider's in plates.** "One person going without is as bad as wasting 3 plates" is easier to argue with than "risk tolerance: medium".
- **The quiet way out for guests.** "No, give mine away" is something you'd happily tap. "Decline" isn't.
- **Hints wait for a pattern,** and tell you why they've turned up.

## For everyone

Checked on every push, at computer and phone size, in light and dark:

- No WCAG 2.2 AA problems found by axe on any main screen.
- Everything works by keyboard, and nothing scrolls sideways on a phone.
- Colour's never the only clue. "Here" is written out on the door list, and tables back up the charts.

axe finds the mechanical problems, not all of them. Nobody who uses a screen reader has tried it yet.
