-- The main number: orders that beat feeding every yes, and what keeps it honest
SELECT count(DISTINCT c.id)::int AS groups, count(s.event_id)::int AS orders,
  count(*) FILTER (WHERE s.beat_usual)::int AS beat_usual,
  count(*) FILTER (WHERE s.short > 0)::int AS ran_short,
  count(*) FILTER (WHERE s.in_range)::int AS in_range,
  count(*) FILTER (WHERE s.took_suggestion)::int AS took_suggestion
FROM club c LEFT JOIN event_score s ON s.club_id = c.id WHERE NOT c.sample;
