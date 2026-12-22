[Docs](README.md) / **Guest lists**

# Bringing your guest list

<img src="images/list.gif" alt="Pasting eight messy names. Showcount reads five yeses, two maybes and one no, then gives an order" width="100%">

**Why this one gets its own page:** everything else depends on it. If the list is read wrong, the forecast is wrong, and it looks just as confident as ever.

## The problem

Organizers already have a list. It's in Luma, a form, or a group chat where people wrote "👍" and "depends lol". Typing 42 names in again isn't going to happen.

**It's working if** a list goes in with no retyping, and nobody who said no gets a pizza.

## What people need

> When my list is already somewhere else, I want to drop it in as it is, so I can get to the order.

**1. As an organizer, I can paste names from a chat**
- *Given* `Noor - maybe`, *when* I paste it, *then* Noor's a maybe.
- *Given* `Ana, yes, vegan`, *then* Ana's a yes who eats vegan.
- *Given* only a name, *then* it's a yes. That's what people mean when they paste a list of who's coming.

**2. As an organizer, I can see what it couldn't read**
- *Given* `Theo - next week is better`, *then* Theo goes in as a maybe, and the app shows me that line so I can fix it.
- It never turns something it can't read into a yes.

**3. As an organizer, I can drop in a file from another tool**
- Names, answers, food and check-ins are found by their column titles.
- *Given* a file where people were checked in, *then* it offers to save it as a past event and doesn't invite everyone again.
- *Given* people who never answered, *then* they aren't counted as a yes.

Every one of these is an automated test.

## Not doing

- **Connecting to Luma directly.** The file already works, and a connection means keys, permissions and something new to break.
- **Allergies.** Food choices help you order. They don't replace asking someone.
- **More than 500 people.** That's a different kind of event.

## Is it any good?

I wrote 25 lines the way people write them, after the rules were finished, and didn't fix the rules to match. `npm run eval:lists` runs it.

| | Before | Now |
|---|---:|---:|
| Lines the rules were written with | 13 of 40 | 40 of 40 |
| Fresh lines they'd never seen | not measured | **17 of 25** |
| Said no or maybe, and got counted as a yes | **14 of the 40** | **0** |

The bottom row's the one I care about. The old version turned "can't, sorry" into a pizza.

The eight it misses all go in as maybes, like "sounds good" and "on my way". That's annoying, but it's a mistake the organizer can see.

## Should AI do this?

It'd read "wish I could" better than my rules do. It'd also send people's names to another company, cost money per list, need a connection, and sometimes be wrong with total confidence.

So there's a bar. An AI reader has to beat 17 of 25 on lines neither of us has seen, **and** still count zero wrong yeses. If real lists turn out to be messier than mine, I'll try it, running on the person's own device if I can.

## Still open

- I haven't seen a real Luma or Partiful file. The column names come from their help pages.
- English only.
- Would people rather fix a line in the box, or fix the person after? I'll watch for that in the first tests.
