[Docs](README.md) / **Backlog**

# Backlog

In order, top first. An item moves up when I learn something, not because it's been waiting.

| | What | Why it's here | Size | Ready? |
|---:|---|---|---|---|
| 1 | Six longer interviews | [Early chats](discovery.md#what-i-heard-first) say the problem's real. Not how much it matters | 3 days | Yes |
| 2 | Switch the website on | [Nobody can try it until then](running-it.md#what-depends-on-what) | Minutes | Yes |
| 3 | Try real Luma and Partiful files | Could break the most useful feature | Half a day | Need a file |
| 4 | One real event | First honest test of the forecast | 2 days | After 1 to 3 |
| 5 | Turn the slider hint on for 10% of groups | It's built, and [the plan's written](release.md) | Half a day | Need groups |
| 6 | Fix an unread line right in the list box | Eight of 25 fresh lines need a hand | 1 day | After watching people |
| 7 | Reminders to answer the check | Silence is the least useful answer | 4 days | Only if few people answer |
| 8 | Swap my guessed rates for measured ones | Maybe, silent and dropped out are all guesses | 2 days | Need about 100 of each |
| 9 | Two organizers on one group | Someone will ask | 3 days | Not until someone does |

Items near the top are small and clear. Items near the bottom are vague on purpose, because I'd only be wrong in more detail.

The ones that are ready are [tickets](https://github.com/ah437/Showcount/issues), with what done looks like on each. Bugs [have their own queue](running-it.md#when-something-breaks). There's a [file for Jira](../planning/jira-import.csv) too, with the same tickets grouped under three epics.

**Next sprint, 11 to 22 January:** find out if anyone minds. Six conversations, five people trying it, one real guest file, the website on, and the "sounds good" bug. 14 points. It's my first sprint with points, so I'll find out if that's too many.

## How I compare ideas

Reach is groups out of 10. Effort is days. Score is reach × impact × how sure I am ÷ effort. They're my estimates, so the score starts the argument. It doesn't finish it.

| | Reach | Impact | Sure? | Effort | Score | |
|---|---:|---:|---:|---:|---:|---|
| "How bad is running out?" slider | 10 | 2 | 60% | 0.5 | 24.0 | Built |
| Past events from memory | 9 | 3 | 80% | 1 | 21.6 | Built |
| Stop counting a "no" as a yes | 7 | 3 | 100% | 1.5 | 14.0 | Built, sprint 3 |
| Door list | 7 | 2 | 90% | 1 | 12.6 | Built |
| Quick count as the front page | 10 | 3 | 80% | 2 | 12.0 | Built |
| Message for the restaurant | 8 | 1 | 70% | 0.5 | 11.2 | Built |
| Bring your own list | 7 | 3 | 70% | 2 | 7.4 | Built |
| Back up and restore | 5 | 2 | 70% | 1 | 7.0 | Built, sprint 3 |
| Share a quick count | 6 | 1 | 50% | 0.5 | 6.0 | Built, sprint 3 |
| "How did the amount feel?" | 7 | 1 | 80% | 1 | 5.6 | Built, sprint 3 |
| "Still coming?" check | 6 | 2 | 50% | 1.5 | 4.0 | Built |
| Results page | 5 | 2 | 80% | 2 | 4.0 | Built |
| Reminders | 6 | 2 | 60% | 4 | 1.8 | Later |
| Direct Luma connection | 3 | 2 | 50% | 5 | 0.6 | Later |
| Refundable deposits | 3 | 2 | 40% | 5 | 0.5 | No |
| Weather in the forecast | 10 | 0.5 | 20% | 3 | 0.3 | No |

The results page scores low and I built it anyway. Without it, nobody has a reason to trust the forecast.

## One close call: backup or reminders?

Reminders are the more exciting feature. More people answer, the forecast gets sharper. I built backup.

| | Backup | Reminders |
|---|---|---|
| If I skip it | Clear your browser and a year of history is gone | Some people stay quiet, which the forecast already allows for |
| What it needs | A file | Phone numbers or emails, which I've never asked for |
| What I know | Losing data is certain to happen to someone | I don't know that people ignore the check |
| Can I undo it? | Easily | Not once I'm holding people's phone numbers |

A sharper forecast is no use to someone whose history just disappeared. And reminders would've broken a promise: guests give a name, and that's it.

**What would change my mind:** fewer than half of guests answering at the first few real events.

## Things I said no to

| | Why |
|---|---|
| **Count remembered events for less** | It sounded obviously right, so I nearly just built it. Then I ran 4,000 invented groups first. It only helped when people's memories were off by around 30%, and made things slightly worse otherwise. [The numbers](decisions.md) |
| **Default food settings** | Quick count already remembers what you typed last time. It'd be a whole settings section to save nobody any time |
| **Themes, logos, custom invites** | That's Partiful's job, and they're good at it |
| **Badges for low waste** | It'd nudge people to order less, and someone would go hungry for a badge |
| **A chat assistant** | You'd be typing a question to get a number that's already on the screen |

My test for new ideas: **does it help someone place this order, or learn for the next one?** If it's neither, it's a no, even if it's small. Small ones are how an app with one job ends up with twelve.

## Shortcuts I'm still paying for

| | What it costs | When I'd fix it |
|---|---|---|
| Request limits live in one server's memory | Can't run two servers | When one isn't enough |
| A lost organizer link can't be recovered | Someone will lose a group | Before inviting strangers to the hosted version |
| No database migrations tool, only "add if missing" | Fine for adding, painful for changing | The first time I need to change a column |
| The slider hint's flag | Two paths to test | 30 April 2027. It's written [in the code](../shared/flags.ts) |
