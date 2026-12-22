-- What does each answer turn out to mean? Checks the forecast's starting guesses.
SELECT CASE WHEN g.check_answer = 'no' THEN 'released'
            WHEN g.check_answer = 'yes' THEN 'confirmed'
            WHEN g.version IS NOT NULL AND g.answer = 'going' THEN 'silent'
            ELSE g.answer END AS answer,
  count(*)::int AS people, count(*) FILTER (WHERE g.came)::int AS came
FROM guest g JOIN event e ON e.id = g.event_id
WHERE e.club_id = $1 AND e.closed_at IS NOT NULL AND g.answer <> 'no'
GROUP BY 1 ORDER BY 1;
