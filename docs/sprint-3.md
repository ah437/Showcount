[Docs](README.md) / **Sprint 3**

# Sprint 3

The work, the bugs, the tests and the changes of plan here are real, and you can see them in the code. The two-week calendar isn't. I worked in shorter bursts with an AI assistant, so the days show how I'd pace this for one person.

## The goal

> **If the order was wrong, you can say so, and the next one gets better. And you never lose your history.**

Before this, Showcount could tell you twelve plates were left over. It couldn't tell whether you minded.

## Planning

Ten days. I planned seven and kept three for testing and surprises.

| Took on | Days | Why now |
|---|---:|---|
| Ask how the amount felt | 1 | Nothing else in the goal works without it |
| Suggest a new slider setting, behind a flag | 1.5 | This is the "next one gets better" part |
| Back up and restore | 1 | [Beat reminders](backlog.md#one-close-call-backup-or-reminders) |
| Share a quick count | 0.5 | Small, and people don't order alone |
| Product health page | 2 | I can't turn a flag up without something to watch |
| Count remembered events for less | 1 | Seemed obvious |

Left out: reminders, two organizers, Luma connection.

## Two stories, up close

**"Did it feel right?"** As an organizer, I can say how the amount felt, so the app learns what I care about and not only who came.

- *Given* an event I've just closed, *when* I pick Too little, About right or Too much, *then* it's saved, and I can change it.
- *Given* an event that's still open, *then* I'm not asked.

**The hint.** As an organizer whose orders keep feeling wrong, I'm offered a better slider setting.

- *Given* my last two orders both felt like too much, *then* I'm offered a lower setting and told why.
- *Given* one felt too big and one too small, *then* I'm not. One night isn't a pattern.
- *Given* I take it, *then* it doesn't offer again until there's a new order to go on.
- It's a suggestion. The slider never moves by itself.

<img src="images/hint.gif" alt="A hint says the last two orders felt like too much and offers a setting of 2 in place of 3. Taking it changes the order from 13 pizzas to 12" width="100%">

That third line wasn't there at the start. See Thursday.

## Done means

- The stories' conditions are automated tests.
- It works on a phone and by keyboard, in light and dark, with no accessibility errors.
- Errors say what happened and what to do next.
- Someone else could understand why it exists from the docs.
- If it's risky, it's behind a flag with a rule for turning it off.

## How it went

| | Plan | What happened |
|---|---|---|
| **Mon** | Remembered events | Ran a simulation before building. **It didn't help. Dropped it** |
| **Tue** | How it felt | Done |
| **Wed, Thu** | The hint | Worked, then kept going. Take "2" and it offered "1". Two nights of leftovers could've talked someone into running out. Now it goes quiet once you've moved |
| **Fri** | Backup | Done. A damaged file gave a wall of code as the error. Now it says nothing was changed |
| **Mon** | Share a count | Done |
| **Mon, Tue** | Clean up | Tested the list reader on messy lines for the first time. **It was counting "can't, sorry" as a yes.** Stopped everything else |
| **Wed, Thu** | Product health | Done. Two bugs on the way: text too pale to read on the dark squares, and "Invalid Date" down the whole table |
| **Fri** | Review and retro | |

**The board, halfway through that calendar:**

| To do | Doing | Checking | Done | Dropped |
|---|---|---|---|---|
| Product health | List reader ⚠️ | Share a count | How it felt | Remembered events |
| | | | The hint | |
| | | | Backup | |

One thing in "Doing" at a time. When the list reader broke, it took that spot and product health went back.

## Review

| | |
|---|---|
| **Did it meet the goal?** | Yes in the app: rate two orders, get a hint, and your history survives a new laptop. Whether hints lead to better orders, I can't know without real groups |
| **Finished** | 5 of the 6, plus one emergency |
| **Dropped** | 1, on purpose |
| **The best thing in it** | Not a feature. It's that a no doesn't get a pizza any more |

## Retro

**Went well**
- Testing the "obvious" idea before building it. It would've gone in, and made most forecasts a little worse.
- Leaving three days free. The list bug would've sunk a full plan.

**Didn't**
- The list reader had been wrong since it was built. It had tests, but I'd only tested tidy lists that I made up.
- "Invalid Date" got past every test, because they checked the table was there and not what it said. I found it by looking.

**Doing differently**

| | Where it stands |
|---|---|
| Anything that reads messy input gets a set of examples it's never seen | [Done for lists](../tests/list-cases-fresh.json) |
| Tests check what a page says, not only that it loads | Done for product health |
| Look at every new screen before calling it finished | Added to how I work |
| Get a real file from a real organizer | Second in the [backlog](backlog.md) |
