-- What a reporting tool is allowed to see. Safe to run again. psql -v password=... -f db/reports.sql
-- No guest names, no event names, no example groups. The "reports" login can't read the real tables at all.
CREATE SCHEMA IF NOT EXISTS reports;
CREATE OR REPLACE VIEW reports.groups AS
  SELECT c.id AS group_id, c.created_at, c.early, count(e.id)::int AS events, count(e.ordered_at)::int AS orders, count(e.closed_at)::int AS scored, min(e.closed_at) AS first_scored_at
  FROM public.club c LEFT JOIN public.event e ON e.club_id = c.id WHERE NOT c.sample GROUP BY c.id;
CREATE OR REPLACE VIEW reports.orders AS
  SELECT s.event_id, s.club_id AS group_id, s.closed_at, s.yes, s.came, s.plates, s.extra, s.short, s.beat_usual, s.in_range, s.took_suggestion, s.saved_cents, s.felt, e.regret AS slider, e.food
  FROM public.event_score s JOIN public.event e ON e.id = s.event_id JOIN public.club c ON c.id = s.club_id WHERE NOT c.sample;
CREATE OR REPLACE VIEW reports.activity AS
  SELECT a.at, a.name, a.club_id AS group_id, a.event_id FROM public.activity a JOIN public.club c ON c.id = a.club_id WHERE NOT c.sample;
SELECT 'CREATE ROLE reports LOGIN' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'reports') \gexec
ALTER ROLE reports PASSWORD :'password';
ALTER ROLE reports SET default_transaction_read_only = on;
GRANT USAGE ON SCHEMA reports TO reports;
GRANT SELECT ON ALL TABLES IN SCHEMA reports TO reports;
