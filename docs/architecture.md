[Docs](README.md) / **Architecture**

# Architecture

```mermaid
flowchart TB
  subgraph browser ["Browser version"]
    A[React app] --> R1[Rules and forecast] --> P1[(Postgres in the tab)]
  end
  subgraph hosted ["Hosted version"]
    B[React app] -->|JSON| F[Fastify] --> R2[Same rules and forecast] --> P2[(Postgres)]
    G["Guests on their phones"] -->|JSON| F
  end
```

One set of rules, one set of SQL, two places to run them.

## Picking the stack

The forecast has to run in two places: in the browser, so the slider feels instant, and wherever orders get locked. That one fact decided most of this.

| | Good | Not so good | |
|---|---|---|---|
| **React + Fastify + Postgres, all TypeScript** | Forecast written once. Types run from the database rows to the screen. Can work with no server | Two builds to look after | **Picked** |
| React + FastAPI + Postgres | Python's great for stats | Forecast written twice, in two languages, waiting to disagree | No |
| Next.js + hosted Postgres | One framework, quick to put online | Wants a server for everything, and six screens don't need server rendering | No |
| React + Supabase | Sign-in and API for free | The rules end up spread across database policies, and nothing works offline | No |
| No framework, SQLite (version one) | Tiny, nothing to install | Screens got hard to change safely, and the browser version needed its own storage code | Replaced |

**What each piece is for**

| | Why it's here |
|---|---|
| **TypeScript** | If a column or a rule changes, everything that used it stops compiling |
| **React, Vite** | Lots of small bits of screen that change together as you type |
| **Fastify, Zod** | A small, quick server. Every request is checked before a rule sees it |
| **PostgreSQL** | The scoring is a query, so it lives next to the data |
| **[PGlite](https://pglite.dev)** | Actual Postgres, compiled for the browser. It also means the tests need no setup |
| **Vitest, Playwright, axe** | Rules, then real clicks, then accessibility |
| **Metabase** (optional) | Questions I didn't think of in advance, through a login that can't see names. [Set-up](running-it.md#metabase) |
| **Amplitude** (optional) | Where people get stuck, once there are enough of them. [What it's sent](running-it.md#amplitude) |
| **GitHub Actions, Docker** | Every push runs the lot against a real Postgres server, and builds the image |

**What I left out**

| | Why not | When I'd add it |
|---|---|---|
| **Kubernetes** | One app and one database. It'd take more looking after than the thing it's looking after | Several services, or more than one server |
| **GraphQL** | One client asking simple questions | Other people building on the API |
| **MongoDB** | Scores come from joining orders, guests and events. That's what Postgres is for | I don't think I would |
| **Stripe** | [Nothing's for sale](product.md#would-anyone-pay) | Someone asks how to pay |
| **Auth0, or any sign-in** | No account is half the point | Two people need to run one group |
| **FullStory, or any screen recording** | It would record people's guest lists | Never here. I'd sit next to someone instead |
| **AI monitoring** | There's no AI in it | If an AI list reader [beats the bar](prd-guest-lists.md#should-ai-do-this) |
| **Redis** | Nothing's slow | A second server, to share request limits |

## Data

```mermaid
erDiagram
  club ||--o{ event : runs
  club ||--o{ past_event : remembers
  event ||--o{ guest : has
  event ||--o| event_score : "scored by a view"
  event ||--o{ activity : logs
```

[`schema.sql`](../db/schema.sql) has the tables, and [`db/insights`](../db/insights) has the queries behind each chart. [`db/site`](../db/site) has the ones that look across every group. They're the same files the app loads, so "See the SQL" can't be out of date.

## API

Built from [one list](../shared/routes.ts) that the server and the web app share.

| | | |
|---|---|---|
| `POST` | `/api/clubs` | Start a group |
| `GET` | `/api/club` | The group, its events and history |
| `POST` | `/api/club/past-events` | Add a past event from memory |
| `DELETE` | `/api/club/past-events/:id` | Remove one |
| `PATCH` | `/api/club` | Turn early features on or off |
| `GET` | `/api/club/backup` | Everything, as a file |
| `POST` | `/api/club/backup` | Add a backup back in |
| `GET` | `/api/club/insights` | Everything on the Results page |
| `POST` | `/api/events` | Make an event |
| `GET` | `/api/events/:id` | Event, guests, forecast and score |
| `PATCH` | `/api/events/:id` | Change the food, price or slider |
| `POST` | `/api/events/:id/guests` | Add a list of people |
| `PATCH` | `/api/events/:id/guests/:guest` | Door list, or an answer you heard |
| `POST` | `/api/events/:id/check` | Ask who’s still coming |
| `POST` | `/api/events/:id/order` | Lock the order |
| `DELETE` | `/api/events/:id/order` | Unlock it |
| `POST` | `/api/events/:id/walk-ins` | Add or remove a walk-in |
| `POST` | `/api/events/:id/close` | Finish the event |
| `DELETE` | `/api/events/:id/close` | Undo that |
| `PUT` | `/api/events/:id/felt` | How the amount felt |
| `DELETE` | `/api/events/:id/names` | Erase names |
| `GET` | `/api/invites/:id` | What a guest sees first |
| `POST` | `/api/invites/:id/rsvps` | Answer an invite |
| `GET` | `/api/me` | A guest’s own answer |
| `PATCH` | `/api/me` | Change it |
| `GET` | `/api/site` | Totals for all groups, for whoever runs the server |

Organizers send their private key as a bearer token, and guests send theirs. Only hashes are stored.

## Running it for real

| Setting | |
|---|---|
| `DATABASE_URL` | Your Postgres. Without it, data goes in `./data`, which is fine for trying it out |
| `TRUST_PROXY=1` | When there's a proxy in front, so request limits see real addresses |
| `SITE_KEY` | Turns on `/api/site`, and Product health for your own groups |
| `AMPLITUDE_KEY` | Sends events with no names to Amplitude. Off by default. `AMPLITUDE_URL` switches to their EU servers |
| `ROLLOUT` | What percent of groups get a new feature, like `slider_hint=10`. [How that works](release.md) |

[`render.yaml`](../render.yaml) sets up the app and a database on Render.

**Known limits:** one server's worth of request limiting, backups are up to your database host, a lost organizer link can't be recovered, and the browser version's data stays on one device unless you move a backup.
