-- Which question gets answers people keep? Silence counts as a miss.
SELECT g.version, count(*)::int AS asked, count(g.check_answer)::int AS answered,
  count(*) FILTER (WHERE (g.check_answer = 'yes') = g.came)::int AS kept,
  count(*) FILTER (WHERE g.came)::int AS came
FROM guest g JOIN event e ON e.id = g.event_id
WHERE e.club_id = $1 AND e.closed_at IS NOT NULL AND g.version IS NOT NULL
GROUP BY g.version ORDER BY g.version;
