# Product requirements

**Status:** version 1 built. **Not yet tested with real organizers.**

## Summary

An organizer needs to give a supplier a number before a deadline. Showcount gives them an order, the odds behind it, and a score afterwards.

**Success:** orders beat "order for every yes" on the organizer's own terms ([how it's measured](04-metrics.md)).

**Out of scope:** payments, ticketing, seating, messages sent by the app, events over 500 replies, allergy safety.

## Flow

```mermaid
flowchart LR
  A[Create event] --> B[Share link] --> C[Guests answer]
  C --> D{Near the deadline?}
  D -- yes --> E[Ask: still coming?] --> F[See range and order]
  F --> G[Lock order] --> H[Tap people in] --> I[Close and score]
  I -. next event learns .-> F
```

![Wireframes](images/wireframes.svg)

The wireframes are an SVG, which Figma can import. There's no separate Figma prototype, since the working app does that job.

## Stories and acceptance criteria

Every "Tested" line is checked by `npm test` or was run in a browser against the real server.

**1. As an organizer, I want an order I can phone in, so I don't have to guess.** (Must)
- Given at least one reply, the event page shows an order in whole packs, its cost and a turnout range. *Tested*
- The suggested order has the lowest expected cost of every possible size. *Tested*
- If nobody has replied, the page says so and shows no order. *Built*

**2. As an organizer, I want to say how much running out matters.** (Must)
- The slider goes from 1 to 20 wasted plates per person who goes without, starting at 3. *Built*
- Raising it never lowers the order. *Tested*
- I can go above or below the suggestion and see what that does to the odds. *Built*

**3. As a guest, I want to answer in seconds, and change my mind without fuss.** (Must)
- I need a name and a meal choice. No account, email or phone. *Tested*
- I can change my answer until the order is locked, and only the latest one counts. *Tested*
- After the deadline I'm told why I can't reply. *Tested*

**4. As an organizer, I want to check who is still coming.** (Must)
- I can ask once, before the deadline, and everyone who said yes or maybe sees one question. *Tested*
- Not answering counts for nothing at first, and for more as the deadline approaches. *Tested*

**5. As an organizer, I want a door list that works on my phone.** (Must)
- One tap marks someone as here, a second tap undoes it. *Tested*
- Walk-ins can be added without a name. *Tested*

**6. As an organizer, I want each event to improve the next one.** (Must)
- Closing an event changes the next forecast, in the right direction, and narrows it. *Tested*
- One extreme event can't break it. *Tested*

**7. As an organizer, I want an honest score.** (Must)
- The forecast is saved when the order is locked and can't be edited later. *Tested*
- A test with too few people says "Too early to call". *Built*

**8. As a guest, I don't want my name kept forever.** (Should)
- The organizer can erase names after closing, and guest links stop working. *Tested*

## Other requirements

| Area | Requirement | State |
|---|---|---|
| Privacy | No email, phone or account. Links stored as hashes | Done |
| Access | One group can't read or change another's events | Tested |
| Safety | Input checked on the server, text escaped, 240 requests a minute per address | Tested, except escaping, which was checked by hand |
| Phones | No sideways scrolling at 380 px, 44 px touch targets | Checked |
| Accessibility | Works by keyboard, charts have text versions, colour is never the only signal | Built, **not tested with a screen reader** |
| Speed | Forecast for 50 people in well under a second | Checked in simulation |
| Failure | Clear message and a retry when the server can't be reached. Forms keep what you typed | Built |

## Risks

| Risk | Why it matters | Answer |
|---|---|---|
| The guessed rates are wrong | Bad first orders | Say so in the app, show a wide range, learn fast |
| Someone goes hungry on our advice | Trust is gone | Show the odds before locking. Never call it certain |
| Few people answer the check | Weak forecast | It still works from RSVPs. Reminders are next on the roadmap |
| Organizer forgets the door list | Nothing learned | It's the only button after ordering |
| Meal choice hints at religion | Sensitive data | "No preference" is the default, names can be erased |
| Organizer loses the link | Loses the history | Shown on the group page with a warning. Recovery isn't built |

## Open questions

1. Is the deadline or the wasted food the bigger pain?
2. Do people understand "17 to 32 people", or do they want one number?
3. Do organizers trust an order below the number of yeses?
