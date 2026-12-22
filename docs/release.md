[Docs](README.md) / **Release**

# Release

**Where it is now:** a working app that nobody outside has used. This is the plan from there.

## Who gets it, and when

| | Who | Move on when | Stop if |
|---|---|---|---|
| **1. One** | One club I can sit next to | They order using it, and tell me how many came | Someone goes hungry and I can't explain why |
| **2. Five** | Five clubs, one campus, invited by hand | Three run a second event | Nobody finishes the door list |
| **3. Open** | Anyone with the link | | One event in four runs short |

The quick count is already safe for anyone, since it keeps nothing and asks for nothing. The stages are for the full version, where people's guest lists are involved.

## How new features go out

A few at a time. The slider hint's the first, because it changes how much food people order.

| Groups | For at least | What I check |
|---:|---|---|
| Me, then anyone with "Try things early" on | One event | Does it make sense when you see it? |
| 10% | 10 orders | Any that ran short after taking it? I'd read every one |
| 25% | 20 orders | Same |
| 50% | 40 orders | Do groups who take it run short more than groups who don't? |
| 100% | | Then delete the flag, by 30 April 2027 |

**Stop rule:** groups who take the hint run short more often than groups who don't. With numbers this small I can't prove it's bad, so a pattern that looks bad is enough to pause.

On the hosted version it's one setting, `ROLLOUT=slider_hint=10`. Back to 0 turns it off for everyone who didn't ask for it early. Going from 10 to 25 only ever adds groups, so nobody has a feature appear and vanish. [The code](../shared/flags.ts) is about 30 lines, and the stop rule's written next to the flag.

<img src="images/backup.gif" alt="The settings page: making a backup, then turning on the switch to see new features early" width="100%">

## Telling people

Clubs first, and by hand.

| | |
|---|---|
| **What I'd say** | "42 people said yes. How many pizzas?" |
| **Where** | Student union club office, club exec group chats, a poster by the pizza place |
| **What they do** | Open a link and type a number. Nothing to install, no account |
| **When** | First three weeks of term, when everyone's running a welcome event |

I wouldn't buy ads. If five clubs don't come back, a thousand visitors won't help.

## Before each release

- [ ] Tests pass on a real Postgres server, on a computer and a phone
- [ ] I've clicked through a whole event myself
- [ ] The version before this one still starts on the new database
- [ ] A backup from the last version still opens in this one
- [ ] Anything that changes an order is behind a flag
- [ ] I know what number I'm watching, and what would make me undo it

## After

First day: does anything error? First week: how many got to an order? First month: [did they come back](metrics.md#coming-back)?

And I ask. One message, the morning after someone's first event: "How'd the food work out?" Their answer goes in [what changed because of someone](discovery.md#what-changed-because-of-someone), with what I did about it.
