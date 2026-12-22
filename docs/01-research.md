# Research

## What I read

- **47 postings with readable text**, from company sites, job boards and aggregators. 43 come from the Canadian search and 4 are American, for comparison. Two games postings didn't show a location. [Every row has a link](../research/postings.csv).
- **103 Canadian listings from 63 companies**, titles only, from four public GitHub trackers. [List](../research/listings.csv). Some overlap with the 47.

**How far to trust this.** For most of the 47 I read excerpts, not whole pages, and I gave a skill a mark only when the text showed it. So every count is a minimum. A skill at 13% might be in far more postings, and the order matters more than the exact share. Glassdoor refused to open, and I didn't get usable posting text from LinkedIn, Indeed or Reddit. Some postings are expired, and Interac has seven because it hires for this role often.

By sector: bank 12, software 11, payments 8, games 5, AI and startups 5, US comparison 4, consumer 2.

## What employers ask for

| Skill | Seen in at least | Shown by Showcount? |
|---|---:|---|
| Cross-functional or stakeholder work | 28 of 47 | Partly: you need a real supplier and a real group |
| Data analysis and product reporting | 25 of 47 | Yes: forecast against actual, dashboards, SQL |
| User or market research, feedback | 22 of 47 | Kit ready, not run yet |
| Requirements, specs or user stories | 21 of 47 | Yes: PRD, stories, acceptance criteria |
| Written or verbal communication | 18 of 47 | Yes: docs and deck |
| Roadmap, scope or MVP planning | 8 of 47 | Yes |
| Agile or sprints | 8 of 47 | Partly: milestones only |
| AI tools or AI fluency | 8 of 47 | Yes, and disclosed |
| Prioritization or backlog | 7 of 47 | Yes: RICE and a cut list |
| Launches and release work | 7 of 47 | Hosted, needs real users |
| Pricing, P&L, revenue or strategy | 7 of 47 | Yes: the order decision and the pricing hypothesis |
| SQL | 6 of 47 | Yes: four tested queries |
| Excel or Sheets | 6 of 47 | No |
| Competitor analysis | 5 of 47 | Yes |
| Dashboards or visualization tools | 5 of 47 | Yes: results page |
| APIs, systems or code | 5 of 47 | Yes: server, database, API |
| Testing or QA | 5 of 47 | Yes: 16 tests and browser runs |
| A/B tests or experiments | 4 of 47 | Yes: built, needs people |
| Jira, Trello or Asana | 4 of 47 | No: use GitHub Issues or Jira for the roadmap |
| Wireframes, mockups or Figma | 4 of 47 | Wireframes, no Figma file |
| Defining metrics or KPIs | 3 of 47 | Yes |

**Needed or nice to have?** The postings usually require being enrolled in school, clear communication, and some proof that you can work with data and people. SQL, Tableau, Jira and Figma are more often listed as preferred or “familiarity with”. Two patterns stood out:

- **A/B tests appear in only 4 of 47**, three of them in games and one at EQ Bank. They set you apart, but they aren't a common requirement, so they shouldn't be the centre of a project.
- **AI shows up in 8 of 47**, and in 14 of the 103 titles. Employers ask for people who use it with judgment.

## Where student portfolios fall short

Hiring advice I found keeps repeating three things: [show what you traded off and what happened after launch](https://www.productmanagerjobboard.com/blog/pm-portfolio-what-to-include), [show how you think rather than polished output](https://pshimanshu.substack.com/p/i-built-myself-like-a-product), and [never claim business results for something that didn't ship](https://craftuplearn.com/blog/product-manager-portfolio-projects-get-hired). These are opinion pieces, not studies.

So the gap is outcomes: a decision, a consequence, and a next version that learned from it. That's also the gap next to [CivicLoop](https://github.com/ah437/CivicLoop), which already shows requirements, integration, process design and operations reporting.

The project had to:
1. End in a decision with a cost for being wrong.
2. Produce its own real data from people I can reach.
3. Be a consumer or small business product, not another public service.
4. Make sense in under a minute.

## 18 ideas

Scores are 1 to 5 for: fit with postings (25), PM skills (25), value (15), analytics (15), execution (10), originality (10). **The scores are my judgment.** Three ideas were checked against outside evidence. The rest are marked as unchecked in the [data file](../research/concepts.csv).

| | Idea | Problem | Scores | Total | What decided it |
|---:|---|---|---|---:|---|
| 1 | **Showcount** (campus and community events) | Free events order food for everyone who said yes, and many never come | 5 / 5 / 4 / 5 / 4 / 4 | 93 | Turns uncertain RSVPs into one order, then scores itself at the door |
| 2 | **Deposit dial** (restaurants and salons) | Owners guess at deposits for no-shows | 4 / 5 / 4 / 4 / 2 / 4 | 81 | Real test needs live bookings and payments |
| 3 | **Menu cut lab** (restaurants) | Owners can't tell which dishes to drop from a menu | 4 / 4 / 4 / 4 / 3 / 4 | 78 | Needs private sales data a student can't get |
| 4 | **Trial referee** (SaaS) | Small teams can't agree if a software trial worked | 4 / 4 / 3 / 4 / 4 / 4 | 77 | Good fit, slow cycle: one trial takes a month |
| 5 | **Private group budget** (friends and travel) | People agree to plans they can't afford because saying so is awkward | 4 / 4 / 4 / 4 / 4 / 1 | 74 | Strong problem, but at least eight live products already do it |
| 6 | **Patch pulse** (gaming) | Small studios can't tell if an update upset players | 4 / 4 / 3 / 4 / 3 / 3 | 73 | Needs access to a live game |
| 7 | **Prompt receipts** (AI) | Teams can't tell which AI answers were checked | 4 / 4 / 3 / 3 / 4 / 3 | 72 | Crowded and hard to measure |
| 8 | **Return window watch** (retail) | Shoppers miss return deadlines and keep things they don't want | 4 / 4 / 4 / 3 / 3 / 2 | 71 | Strong problem, but value comes from inbox access and reminders are easy to copy |
| 9 | **Slot swap** (student work) | Part-time staff can't find someone to cover a shift | 4 / 4 / 4 / 3 / 3 / 2 | 71 | Needs a whole workplace to join at once |
| 10 | **Transfer risk** (transit) | A trip planner hides how often a connection is missed | 3 / 4 / 4 / 4 / 3 / 3 | 71 | Too close to CivicLoop: public data and city service |
| 11 | **Plan switch** (telecom) | People stay on a plan that no longer fits | 4 / 4 / 4 / 3 / 3 / 2 | 71 | Prices change daily and comparison sites exist |
| 12 | **Reply debt** (marketplaces) | Sellers lose buyers by replying late | 4 / 4 / 3 / 4 / 3 / 2 | 71 | Needs access to a marketplace inbox |
| 13 | **Waiting room truth** (health) | Clinics give no honest wait estimate | 3 / 4 / 4 / 4 / 2 / 3 | 69 | Needs clinic systems |
| 14 | **Dock clock** (logistics) | Trucks queue because loading times are guesses | 3 / 4 / 4 / 4 / 2 / 3 | 69 | Users can't be reached for testing |
| 15 | **Refill sync** (health) | Several prescriptions run out on different days | 3 / 4 / 5 / 2 / 2 / 3 | 66 | Health risk is too high for a student launch |
| 16 | **Return to shelf** (retail operations) | Returned items wait too long to be resold | 3 / 4 / 4 / 3 / 2 / 3 | 66 | Needs store systems |
| 17 | **Library of things** (sharing) | Expensive tools sit unused in one building | 3 / 3 / 3 / 3 / 4 / 2 | 60 | Supply problem more than a product problem |
| 18 | **Set list vote** (live music) | Small venues don't know what a crowd wants | 3 / 3 / 2 / 3 / 4 / 3 | 59 | Fun, weak business case |

I shook the scores by up to a point each and the weights by up to 30%, 20,000 times. Showcount came first in 67% of runs and the runner-up in 9%. That tests my arithmetic, not my taste. [Script](../research/build_research.py)

<details><summary>The full card for every idea</summary>

| Idea | For whom | Why it matters | Solution and core features | PM skills | Build | What's different | Why a recruiter might care |
|---|---|---|---|---|---|---|---|
| **Showcount** | Club execs and volunteer event organizers | Waste, cost, or hungry guests | RSVP page, still-coming check, order suggestion, door list | Analysis, metrics, prioritization, experiments, commercial calls | Node, SQLite, small forecast model | Prices the mistake instead of adding a flat buffer | It says a number, then gets graded |
| **Deposit dial** | Owners of small restaurants and salons | An empty slot can’t be resold | Suggests a deposit by day and party size, tests two levels | Pricing, experiments, stakeholder work | Booking add-on, payments sandbox | Finds the smallest deposit that works | Pricing with a clear trade-off |
| **Menu cut lab** | Independent restaurant owners | Slow dishes waste stock and kitchen time | Import sales, group dishes that sell together, trial removals | Analysis, prioritization, commercial | CSV import, basket analysis | Shows what a dish pulls along with it | “Which dish would you kill?” |
| **Trial referee** | Small teams buying software | Trials end with opinions, not a decision | Agree the pass mark first, log use, vote at the end | Requirements, success metrics, stakeholders | Web app, calendar links | Success is set before the trial starts | Every PM has lived this |
| **Private group budget** | Friends planning trips | People overspend or quietly drop out | Private limits, show only what fits everyone | Research, privacy trade-offs, growth | Web app with invite links | Nothing any more: the market is full | Relatable, but already built many times |
| **Patch pulse** | Small game studios | A bad update loses players fast | Reads reviews by patch, flags what changed | Feedback analysis, prioritization | Review feed, text grouping | Ties a complaint to one update | Games roles ask for this directly |
| **Prompt receipts** | Teams using AI at work | Unchecked answers reach customers | Tag an answer, log who checked it and how | AI, requirements, risk | Browser extension | Tracks the check, not the prompt | Topical |
| **Return window watch** | Online shoppers | A missed deadline costs the full price | Forward receipts, get a deadline and the return steps | Research, retention, growth | Inbox parsing, reminders | Ranks by money at risk | Everyone has done it |
| **Slot swap** | Part-time staff and their managers | Uncovered shifts hurt everyone | Post a shift, offer to people allowed to take it | Requirements, workflow, marketplace | Web app, text alerts | Follows the manager’s rules | Students know the pain |
| **Transfer risk** | GTA commuters | One missed connection can cost 30 minutes | Shows the odds of making each connection | Analysis, APIs | Transit feeds, delay history | Odds instead of a schedule | Local and concrete |
| **Plan switch** | People on phone plans | Old plans quietly get worse value | Read a bill, compare on real use | Pricing, research | Bill parsing, plan data | Uses real usage | Easy to explain |
| **Reply debt** | People selling secondhand | Slow replies lose the sale | Ranks waiting buyers, drafts answers | Marketplace metrics, AI | Inbox add-on | Sorts by chance of a sale | Clear funnel |
| **Waiting room truth** | Walk-in clinic patients | People wait hours or give up | Patients report waits, clinic confirms | Research, trust, data quality | Web app, queue model | Two sources checked against each other | Everyone has waited |
| **Dock clock** | Small trucking firms and warehouses | Drivers lose paid hours | Learns real loading times, books slots | B2B discovery, analysis | Booking app | Slots sized by real loading times | Unusual for a student |
| **Refill sync** | Family caregivers | Several pharmacy trips and missed doses | One calendar that lines up refill dates | Research, risk | Calendar app | Built for the caregiver | Meaningful |
| **Return to shelf** | Store operations teams | Stock loses value while it waits | Ranks returns by value lost per day | Operations, analysis | Dashboard on store data | Sorts by lost value | Clear business case |
| **Library of things** | People in one building | Rarely used tools cost space and money | Lend within the building, with a deposit | Marketplace, trust | Web app | Building-sized | Friendly, but familiar |
| **Set list vote** | Small venues and bands | Low engagement between songs | Audience votes on the next song by phone | Engagement, live experiments | Live web app | Votes change the show | Fun demo |

</details>

## Three ideas, checked

**Private group budgets.** Strong demand: an [Ally Bank survey](https://media.ally.com/2025-07-30-New-Ally-Bank-Survey-Reveals-the-Hidden-Financial-Cost-of-Friendships) found 44% of Gen Z and millennials had skipped a major social event over cost. But Farely, Tripwave, WeGoing, Trip Pulse, Hushplan, Wise Piggy, Sorted and Plot Travel already offer private budgets. **Dropped.**

**Return deadlines.** Also strong: in an [Angus Reid survey for ReturnBear](https://retail-insider.com/retail-insider/2022/08/canadians-keeping-unwanted-retail-purchases-rather-than-returning-them-since-the-pandemic-study/), 46% of Canadians aged 18 to 34 had lost money on things they didn't return. ReturnBear sells return services, so read it with care. The useful version needs access to people's inboxes. **Dropped.**

**Food for free events.** [PheedLoop's check-in data](https://web.pheedloop.com/blog/event-data-lab-report-5) from over 1,070 events puts the median no-show rate at about 28% for free events and 37% for small ones, against 17% for paid. In [one example](https://meetings.skift.com/2026/09/02/the-100-experiment-that-slashed-no-show-rates-to-just-10/), 84 people registered and 38 came. I can test it on campus without anyone's permission but the organizer's. **Chosen.**
