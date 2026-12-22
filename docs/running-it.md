[Docs](README.md) / **Running it**

# Running it

How the hosted version gets looked after. The browser version has no server, so there's nothing to fall over.

**Nobody's using it yet.** This is here so the first five clubs don't have to find the problems for me.

## What people can count on

| Promise | How I'd know | If it's broken |
|---|---|---|
| 99.5 of 100 requests work | `npm run speed < server.log` | New features stop until it's back |
| 95 in 100 answer in under 0.3 seconds | Same | Find the slow query before adding anything |
| Nobody loses an order they locked | Restore practice, once a month | Drop everything |

99.5% allows about three and a half hours of trouble a month. That's right for a pizza order. It'd be wrong for a hospital.

**Where it stands:** I ran 20 made-up groups at once against a real Postgres server on a two-core machine. All 1,440 requests worked, half in under 45 ms and 95 in 100 in under 67 ms. That's a quick check on one machine, not a promise about yours.

## What depends on what

```mermaid
flowchart LR
  W[Switch the website on] --> F[Watch five people use it]
  T[Six conversations] --> E[One real event]
  F --> E
  L[A real Luma file] --> E
  E --> C[Invite five clubs]
  R[Practise a restore on the host] --> C
  K[A way back in if you lose your link] --> C
  C --> H[Slider hint to 10%]
  H --> X[Remove the flag, by 30 April]
  classDef path fill:#2147c9,color:#fff,stroke:#2147c9
  class T,E,C,H path
```

Dark is the longest path. If the conversations slip a week, everything after them does too. Switching the website on takes five minutes and people can't try the app until it's done, so it goes first.

**Depends on someone else:** a person willing to share a guest list, a club with an event in January, and Luma and Partiful not changing their files.

## When something breaks

| | What it looks like | How fast | Example |
|---|---|---|---|
| **P1** | Someone could go hungry, or data's lost | Drop everything | A no counted as a yes |
| **P2** | Someone can't finish, and there's no way round | This week | Lost organizer link |
| **P3** | Annoying, but you get there | Next sprint | "Sounds good" read as a maybe |
| **P4** | Looks wrong | When I'm nearby | A label wraps badly |

New reports go into [their own queue](https://github.com/ah437/Showcount/issues?q=is%3Aopen+label%3A%22needs+triage%22), apart from planned work. Twice a week I go through it: can I make it happen, how bad is it, now or later? Then the label comes off. P1s don't wait for that.

**In the moment:**

1. Turn off anything new: `ROLLOUT=slider_hint=0`, and restart.
2. Still broken? Put the last version back.
3. Tell people what's wrong and what to do meanwhile. "Order for everyone who said yes" is always a safe answer.
4. Then work out why.

**Afterwards:** what happened, why nothing caught it, and one change so it can't happen the same way. The [list reader bug](sprint-3.md#retro) is the one I've done so far.

## Practice runs

I tried these before needing them.

| | What happened |
|---|---|
| **Restore a backup** | Worked. 80 groups and 6,211 guests came back with the same scores. That was on my machine, so it still has to be done [on the real host](https://github.com/ah437/Showcount/issues) |
| **Go back one version** | Worked. The older version starts fine on the newer database |
| **Go back to before sprint 3** | **Didn't start.** Sprint 3 added a column to the scoring view, and Postgres won't take one away. Run `DROP VIEW event_score CASCADE;` first and it's fine. The view gets rebuilt when the app starts, so no data's lost. Run `db/reports.sql` again after |

```bash
pg_dump -Fc "$DATABASE_URL" -f showcount.dump          # back up
pg_restore -d "$EMPTY_DATABASE_URL" showcount.dump     # bring it back somewhere new
```

## Seeing what's going on

Three tools, three different questions.

| | Question | Who sees it |
|---|---|---|
| **Product health**, in the app | Is it working for people? | Whoever runs it |
| **Metabase** | Anything I didn't think to ask in advance | Whoever runs it, without touching the real tables |
| **Amplitude** | Which step do people get stuck on? | Whoever runs it. **Off unless you turn it on** |

### Metabase

Six charts: the main number, events that ran short, turnouts inside the range, the trend by month, how far new groups get, and how the amount felt. There's a picture of it, filled with 80 made-up groups, attached to each [test run](https://github.com/ah437/Showcount/actions/workflows/ci.yml) as "dashboard".

```bash
docker compose --profile reports up --build
METABASE_EMAIL=you@example.com METABASE_PASSWORD=pick-one npm run reports
```

It signs in with [a login that can only read](../db/reports.sql) and can't see guests' names, or what anyone called their event. Every push builds this whole thing from scratch and checks that login really is locked out. The questions are [plain SQL files](../db/reports).

### Amplitude

Set `AMPLITUDE_KEY` and the server sends what happened, like "order locked", with scrambled IDs. No names, no event titles, no IP addresses. If Amplitude's down, events wait and go later, and nobody using the app notices. If you turn this on, tell your organizers.

It isn't in the browser version at all, so "your list never leaves your device" stays true. I've tested it against a stand-in, not a real Amplitude account.
