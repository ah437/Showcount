-- How far do new groups get? Each step only counts groups that did the one before.
WITH g AS (
  SELECT c.id,
    EXISTS (SELECT 1 FROM event e WHERE e.club_id = c.id) AS made,
    EXISTS (SELECT 1 FROM event e JOIN guest q ON q.event_id = e.id WHERE e.club_id = c.id AND q.answer = 'going' GROUP BY e.id HAVING count(*) >= 5) AS list,
    EXISTS (SELECT 1 FROM event e WHERE e.club_id = c.id AND e.ordered_at IS NOT NULL) AS ordered,
    EXISTS (SELECT 1 FROM event e WHERE e.club_id = c.id AND e.closed_at IS NOT NULL) AS scored,
    (SELECT count(*) FROM event e WHERE e.club_id = c.id AND e.closed_at IS NOT NULL) >= 2 AS twice
  FROM club c WHERE NOT c.sample
)
SELECT count(*)::int AS started, count(*) FILTER (WHERE made)::int AS made_event,
  count(*) FILTER (WHERE made AND list)::int AS added_guests, count(*) FILTER (WHERE made AND list AND ordered)::int AS locked_order,
  count(*) FILTER (WHERE made AND list AND ordered AND scored)::int AS scored_order,
  count(*) FILTER (WHERE made AND list AND ordered AND scored AND twice)::int AS did_it_again
FROM g;
