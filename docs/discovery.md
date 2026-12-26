[Docs](README.md) / **Discovery**

# Discovery

**I've had early chats, but no structured interviews yet.** Apart from those chats, everything here is from published sources, or it's a guess with a label on it. This page is mostly about finding out.

## What I heard first

Before building, I talked to about four or five members from each of three student clubs. These were informal, so I'm treating them as a starting point and not proof.

| What they said | What I did about it |
|---|---|
| They'd ordered the wrong amount before | Took it as a sign the problem was worth working on |
| They had results from past events logged, and wanted to put them in | Built [past events](decisions.md) into the forecast |

## The job

> When the food order's due and I don't trust the RSVPs, I want a number I can explain, so I'm not the one who ran out or the one who wasted the budget.

It's not "predict attendance". Nobody lies awake over attendance. They worry about having to answer for the food.

## Who I think has it

*Made-up people, to help me decide who to talk to. Not from interviews.*

| | Priya, club events lead | Marcus, meetup host | Jo, guest |
|---|---|---|---|
| | Four free events a term, pizza money from the student union | Monthly talks, a sponsor pays | Says yes on Tuesday, decides on Friday |
| Worried about | Running out in front of everyone | Telling a sponsor half of it was binned | Letting people down |
| Does now | Takes some off and hopes | Exports the list, then guesses | Goes quiet |
| Would leave if | It's one more account | He had to move off Luma | It takes more than a tap |

## A night, and where it goes wrong

| | What happens | Where it hurts | What Showcount does |
|---|---|---|---|
| **Two weeks out** | Posts a link in the chat | It doesn't yet | Nothing. Keep your tool |
| **Two days out** | "Still coming??" | Three thumbs up out of 42 | One question per guest, one tap |
| **Order time** | Picks a number | **The worst part.** No good way to choose | A range, an order, the odds |
| **At the door** | Food, music, hellos | Nobody's counting | Tap a name, or type one total later |
| **After** | "I think it went fine?" | Next time starts from zero | A score, and a tighter range |

## Ways I could help

```mermaid
flowchart LR
  G["Order about the right amount"] --> A["I don't trust the yeses"]
  G --> B["I don't know how much extra is sensible"]
  G --> C["I never remember what happened last time"]
  A --> A1["Forecast from past events"]:::built
  A --> A2["Ask who's still coming"]:::built
  A --> A3["Charge a deposit"]:::no
  B --> B1["The slider"]:::built
  B --> B2["Hint when orders keep feeling wrong"]:::flag
  C --> C1["Add past events from memory"]:::built
  C --> C2["Door list and score"]:::built
  classDef built fill:#2147c9,color:#fff,stroke:#2147c9
  classDef flag fill:#e9edff,color:#131a35,stroke:#2147c9
  classDef no fill:#fff,color:#666,stroke:#bbb,stroke-dasharray:4
```

Dark is built, pale is behind a flag, dashed is a no. A deposit would probably work best of all. [Here's why it's still a no](decisions.md).

## What has to be true

Sorted by how much trouble I'm in if it's wrong.

| I'm assuming | How sure | Cheapest way to check |
|---|---|---|
| Wasting food, or running out, bothers people enough to change what they do | **Not very** | Six conversations |
| They'll order less than the number of yeses if the reason is clear | **Not very** | Show five people the first screen and ask what they'd order |
| They'll say how many came, after the event | Half | One real event. Did they do it without a nudge? |
| Luma and Partiful files look the way their help pages say | Half | Ask for one real file, names removed |
| People remember old turnouts well enough to help | Fairly | **Checked by simulation.** Fine, unless they're off by around 30% |
| Guests will answer one question | Fairly | The A/B test counts silence as a miss |

The two I'm least sure of are at the top, and no amount of code will settle them.

## The conversations

These are the longer ones, still to do. Six people who ordered food for a free event in the last six months, 15 minutes each. Not close friends. The app stays closed until the end.

1. Tell me about the last event you ordered food for.
2. How'd you pick the amount?
3. How many came? How do you know?
4. What happened to the leftovers? Or, what happened when it ran out?
5. What have you tried, to get a better number?
6. Which is worse, running out or throwing food away? How much worse?

I won't ask "would you use this?" People say yes to be nice. That's the whole problem.

| | Date | What they run | Yeses, ordered, came | The worst part, in their words | What they've tried |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| 6 | | | | | |

**Then a short survey,** only if the conversations point the same way. Four questions, all about the last event and not events in general: how many said yes, how many you ordered for, how many came, and what you did with what was left. It's for finding out how common the problem is. It can't tell me why.

**After launch, one a month.** One organizer who came back, or one who didn't.

## Five people, one phone, ten minutes

"You're ordering pizza for this. Do whatever you'd do." Then I stay quiet.

| | It works if |
|---|---|
| What's this page telling you? | They say how much to order, in their own words |
| Running out would be a disaster. Change it | They find the slider and see the order go up |
| What does "14 to 37 people" mean? | They say it could be anywhere in there |
| Last month 38 said yes and 22 came. Tell it | They add it without help |
| Would you order less than the number of yeses? | They can say why, or why not |

If two people trip on the same thing, I fix it before going on.

## One real event

Something small, where running out can be fixed with a phone call. The organizer writes down **their own number first**, before they see mine.

| | |
|---|---|
| Event, date | |
| Said yes | |
| The organizer's guess | |
| Showcount's range and order | |
| What they really ordered | |
| Came | |
| What went wrong | |

Guests get told: "We keep your name, food choice and whether you came, so we order better. Ask and we'll erase it."

## When I'd stop

- Four of six people shrug at wasted food and running out.
- By the third event, the range is still too wide to change what anyone orders.
- Organizers look at the number, then order for every yes anyway.

## What changed because of someone

| Date | What happened | What changed |
|---|---|---|
| Before building | Club members said they had past results logged and wanted to use them | You can add past events, and the forecast adjusts to them |
