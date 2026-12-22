-- Of the groups that ran their first event in a given month, how many ran one 1, 2, 3... months later?
WITH runs AS (
  SELECT DISTINCT e.club_id, date_trunc('month', e.closed_at) AS month FROM event e JOIN club c ON c.id = e.club_id WHERE e.closed_at IS NOT NULL AND NOT c.sample
), first AS (SELECT club_id, min(month) AS cohort FROM runs GROUP BY club_id)
SELECT f.cohort, (extract(year FROM age(r.month, f.cohort)) * 12 + extract(month FROM age(r.month, f.cohort)))::int AS months_later,
  count(*)::int AS groups
FROM runs r JOIN first f USING (club_id) GROUP BY 1, 2 ORDER BY 1, 2;
