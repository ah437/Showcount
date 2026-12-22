-- INVENTED. 80 groups over six months, so the Product health page has something to show before there are real ones.
-- The behaviour is made up, including who comes back. It says nothing about how Showcount will do.
SELECT setseed(0.42);
INSERT INTO club (id, name, key_hash, created_at)
  SELECT 'c' || i, 'Group ' || i, 'k' || i, date_trunc('month', now()) - interval '6 months' + random() * interval '170 days' FROM generate_series(1, 80) i;
CREATE TEMP TABLE plan AS
  SELECT c.id AS club, c.created_at, n, random() AS luck, (ARRAY[2, 3, 3, 3, 5, 8])[1 + floor(random() * 6)::int] AS regret, 18 + floor(random() * 30)::int AS people, .35 + random() * .5 AS shows
  FROM (SELECT *, row_number() OVER (ORDER BY created_at) AS r FROM club) c, LATERAL generate_series(1, CASE WHEN random() + r * 0 < .17 THEN 0 WHEN random() < .3 THEN 1 WHEN random() < .5 THEN 3 ELSE 6 END) n;
INSERT INTO event (id, club_id, name, place, starts_at, order_by, food, feeds, price_cents, regret, created_at)
  SELECT club || '-' || n, club, 'Event ' || n, 'Room', created_at + n * interval '26 days', created_at + n * interval '26 days' - interval '1 day', 'Large pizza', 3, 1800, regret, created_at + (n - 1) * interval '26 days'
  FROM plan WHERE created_at + (n - 1) * interval '26 days' < now();
INSERT INTO guest (id, event_id, name, answer, meal, came, created_at)
  SELECT p.club || '-' || n || '-' || g, p.club || '-' || n, 'Guest ' || g, 'going', 'No preference', random() < shows, p.created_at
  FROM plan p, generate_series(1, people) g WHERE (n > 1 OR luck > .14) AND EXISTS (SELECT 1 FROM event e WHERE e.id = p.club || '-' || n);
UPDATE event e SET ordered_at = order_by, ordered_packs = ceil(x.yes * (.62 + .035 * least(regret, 8)) / 3)::int, suggested_packs = ceil(x.yes * (.62 + .035 * least(regret, 8)) / 3)::int + (random() < .25)::int,
    forecast_low = floor(x.yes * .36)::int, forecast_mid = floor(x.yes * .6)::int, forecast_high = ceil(x.yes * .84)::int
  FROM (SELECT event_id, count(*) AS yes FROM guest GROUP BY 1) x WHERE x.event_id = e.id AND e.order_by < now() AND (right(e.id, 2) <> '-1' OR random() > .12);
UPDATE event SET closed_at = starts_at + interval '3 hours' WHERE ordered_at IS NOT NULL AND starts_at < now() - interval '3 hours' AND random() > .1;
UPDATE event e SET felt = CASE WHEN s.short > 0 THEN 'too little' WHEN s.extra > s.came * .35 THEN 'too much' ELSE 'about right' END FROM event_score s WHERE s.event_id = e.id AND random() < .7;
