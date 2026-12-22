[Docs](README.md) / **Requirements**

# Requirements

**Goal:** an organizer gets an order they trust before their deadline, and a better one next time.

**Not doing:** payments, ticketing, seating charts, sending messages for you, more than 500 people, or allergy safety. Meal counts help you order. They don't replace asking someone about an allergy.

## Stories

*Tested* means an automated test checks it on every push.

**1. Get an answer without signing up**
- Two numbers give an order, a range and the odds. *Tested*
- Adding a past event narrows the range. *Tested*
- What I typed is still there when I come back. *Tested*

**2. Say how much running out matters**
- The slider runs from 1 to 20 wasted plates per person who goes without, and starts at 3.
- Moving it up never lowers the order. *Tested*
- The suggested order is the cheapest of every possible size, by my own rule. *Tested*

**3. Bring my own guest list**
- I can paste names, or choose or drop in a CSV. Statuses, diets and check-ins are picked up. *Tested*
- People who haven't answered aren't counted as a yes. *Tested*
- A list with check-ins is offered as a past event, not added as guests. *Tested*
- Column names come from help pages and common exports. **I haven't tried a real Luma or Partiful file yet.**

**4. Guests answer in seconds** (hosted version)
- A name and a food choice. No account, email or phone number. *Tested*
- They can change their mind until the order is locked, and only the latest answer counts. *Tested*
- When it's too late, they're told why. *Tested*

**5. Order**
- I can go above or below the suggestion and see what that does to the odds.
- I get a message to send the restaurant, with whole packs for each diet. *Tested*
- I can unlock a locked order until the event starts. *Tested*
- If two people lock it at once, only one wins. *Tested*

**6. Run the door**
- One tap marks someone here, and another undoes it. *Tested*
- 25 taps in a row all count. *Tested*
- I can't close an event with nobody marked, because that would teach the forecast that nobody comes. *Tested*
- I can reopen an event I closed by mistake. *Tested*

**7. See if it was any good**
- The forecast is saved with the order, so it can't be quietly improved later. *Tested*
- A test with too few people says it's too early to call.

**8. Not keep people's names forever**
- I can erase names after an event, and guests' links stop working. *Tested*

## Everything else

| | |
|---|---|
| **Accessible** | No WCAG 2.2 AA problems found by axe on any main screen, light or dark. Works by keyboard. Not tried with a screen reader user |
| **Phones** | Nothing scrolls sideways at phone width. *Tested* |
| **Private** | The browser version sends nothing anywhere. The hosted one stores links as hashes, and one group can't see another. *Tested* |
| **Fast** | The first screen is about 90 KB of code. The in-browser database is about 6 MB, so it only loads if you open an event or the example |
| **Honest when it fails** | Every error says what happened and what to do, and your typing survives |

## Risks

| | What I'm doing about it |
|---|---|
| My starting guesses are wrong | Say so, start wide, and compare them with real answers on the Results page |
| Someone goes hungry because of the number | Show the odds before you lock it. Never call it certain |
| Nobody finishes the door list | It's the only thing to do after ordering, and quick count needs just one number |
| Clearing your browser deletes everything | Said on the page. An export is on the [roadmap](roadmap.md) |
| A meal choice hints at someone's religion | "No preference" is the default, and names can be erased |
