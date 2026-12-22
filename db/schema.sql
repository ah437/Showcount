-- Showcount's tables. Runs on a normal Postgres server and on Postgres in the browser (PGlite).
CREATE TABLE IF NOT EXISTS club (
  id text PRIMARY KEY, name text NOT NULL,
  key_hash text UNIQUE NOT NULL,              -- the private organizer link, never stored as is
  sample boolean NOT NULL DEFAULT false,      -- example data, left out of every site-wide number
  created_at timestamptz NOT NULL
);
-- Events from before the group used Showcount: "38 said yes, 22 came"
CREATE TABLE IF NOT EXISTS past_event (
  id text PRIMARY KEY, club_id text NOT NULL REFERENCES club(id) ON DELETE CASCADE, name text NOT NULL,
  said_yes int NOT NULL CHECK (said_yes > 0), said_maybe int NOT NULL DEFAULT 0, came int NOT NULL CHECK (came >= 0),
  created_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS event (
  id text PRIMARY KEY, club_id text NOT NULL REFERENCES club(id) ON DELETE CASCADE,
  name text NOT NULL, place text NOT NULL, starts_at timestamptz NOT NULL, order_by timestamptz NOT NULL,
  food text NOT NULL, feeds int NOT NULL CHECK (feeds > 0), price_cents int NOT NULL CHECK (price_cents >= 0),
  regret int NOT NULL CHECK (regret BETWEEN 1 AND 20),   -- wasted plates that feel as bad as one hungry guest
  walk_ins int NOT NULL DEFAULT 0, created_at timestamptz NOT NULL,
  check_sent_at timestamptz, ordered_at timestamptz, ordered_packs int, suggested_packs int,
  forecast_low int, forecast_mid int, forecast_high int, -- frozen when the order is locked
  closed_at timestamptz, walked_in int NOT NULL DEFAULT 0,
  CHECK (order_by <= starts_at)
);
CREATE TABLE IF NOT EXISTS guest (
  id text PRIMARY KEY, event_id text NOT NULL REFERENCES event(id) ON DELETE CASCADE,
  token_hash text UNIQUE,                     -- null for people the organizer added
  name text NOT NULL, answer text NOT NULL CHECK (answer IN ('going', 'maybe', 'no')), meal text NOT NULL,
  version text CHECK (version IN ('A', 'B')), -- which "still coming?" question they were given
  check_answer text CHECK (check_answer IN ('yes', 'no')), check_at timestamptz,
  came boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS activity (
  at timestamptz NOT NULL, name text NOT NULL, club_id text, event_id text, guest_id text
);
-- Added after the first release, so databases that already exist catch up
ALTER TABLE event ADD COLUMN IF NOT EXISTS felt text CHECK (felt IN ('too little', 'about right', 'too much')); -- how the amount felt to the organizer
ALTER TABLE club ADD COLUMN IF NOT EXISTS early boolean NOT NULL DEFAULT false; -- asked to try new things first
ALTER TABLE activity ADD COLUMN IF NOT EXISTS n bigint GENERATED ALWAYS AS IDENTITY;
ALTER TABLE activity ADD COLUMN IF NOT EXISTS sent_at timestamptz; -- when it went to Amplitude, if that's turned on
CREATE INDEX IF NOT EXISTS activity_unsent ON activity (n) WHERE sent_at IS NULL;
CREATE INDEX IF NOT EXISTS event_by_club ON event (club_id);
CREATE INDEX IF NOT EXISTS guest_by_event ON guest (event_id);
CREATE INDEX IF NOT EXISTS activity_by_event ON activity (event_id, name);

-- The one place that defines a good order. The app, the dashboard and the site numbers all read it.
CREATE OR REPLACE VIEW event_score AS
WITH people AS (
  SELECT e.*, count(g.id) FILTER (WHERE g.answer = 'going')::int AS yes,
    (count(g.id) FILTER (WHERE g.came) + e.walked_in)::int AS came
  FROM event e LEFT JOIN guest g ON g.event_id = e.id WHERE e.closed_at IS NOT NULL GROUP BY e.id
), plates AS (
  SELECT *, ordered_packs * feeds AS plates, ceil(yes::numeric / feeds)::int AS usual_packs FROM people
), miss AS (
  SELECT *, greatest(0, plates - came) AS extra, greatest(0, came - plates) AS short,
    greatest(0, plates - came) + regret * greatest(0, came - plates) AS mistakes,
    greatest(0, usual_packs * feeds - came) + regret * greatest(0, came - usual_packs * feeds) AS usual_mistakes
  FROM plates
)
SELECT id AS event_id, club_id, name, starts_at, closed_at, yes, came, plates, extra, short, mistakes, usual_mistakes,
  mistakes < usual_mistakes AS beat_usual,               -- better than ordering for everyone who said yes
  came BETWEEN forecast_low AND forecast_high AS in_range,
  forecast_low, forecast_mid, forecast_high,
  (usual_packs - ordered_packs) * price_cents AS saved_cents,
  ordered_packs = suggested_packs AS took_suggestion,
  felt
FROM miss;
