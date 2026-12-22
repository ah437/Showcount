-- Do groups come back within 60 days of closing their first event? Only counts groups that have had 60 days.
WITH first AS (SELECT club_id, min(closed_at) AS t FROM event WHERE closed_at IS NOT NULL GROUP BY club_id)
SELECT date_trunc('month', f.t) AS first_month, count(*)::int AS groups,
  count(*) FILTER (WHERE EXISTS (SELECT 1 FROM event e WHERE e.club_id = f.club_id AND e.created_at > f.t AND e.created_at <= f.t + interval '60 days'))::int AS came_back
FROM first f JOIN club c ON c.id = f.club_id WHERE NOT c.sample AND f.t < now() - interval '60 days' GROUP BY 1 ORDER BY 1;
