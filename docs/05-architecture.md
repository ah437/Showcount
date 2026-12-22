# Architecture

```mermaid
flowchart LR
  O[Organizer] & G[Guest] --> UI[Web app, plain JavaScript]
  UI -->|JSON over HTTPS| S[Node server]
  S --> R[Rules: core/service.js]
  R --> M[Forecast: core/model.js]
  S --> D[(SQLite)]
  X[Demo page] --> R
  X -. storage in the tab .-> R
```

The rules and the forecast are one set of files used by the server, the demo and the tests, so the demo can't drift from the real thing.

| Part | Choice | Why | Would change when |
|---|---|---|---|
| Server | Node, no packages | Nothing to update or audit | Many more endpoints |
| Database | SQLite, built into Node (still marked experimental) | One file, real SQL | More than one server |
| Front end | Plain JavaScript | Six screens don't need a framework | More people work on it |
| Sign-in | A private link per group | Guests and volunteers won't make accounts | Someone needs roles |

## Data

`club` 1—many `event` 1—many `guest`, plus an `activity` log. Private links are stored as SHA-256 hashes, so the database can't be used to open them.

## The forecast, in plain words

1. Each answer has a starting chance of turning up. Yes is 63%, from PheedLoop's small free events, or 72% for 50 or more yeses.
2. Two things move the whole crowd together: how this group usually behaves, and how this one night goes. Past events narrow the first. Nothing narrows the second.
3. That gives a chance for every possible turnout. Walk-ins are added.
4. For each order size, add up expected waste and expected shortage using the organizer's weight, and take the cheapest. It's the newsvendor problem from operations courses.

## Limits

- One server. The request limit resets when it restarts.
- No backups set up. Copy the database file.
- A lost organizer link can't be recovered.
- People on one Wi-Fi network share a request limit of 240 a minute.
