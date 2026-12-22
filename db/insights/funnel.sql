-- Where do events stop? Each step only counts events that made it through the one before.
WITH e AS (
  SELECT e.*, (SELECT count(*) FROM guest g WHERE g.event_id = e.id AND g.answer = 'going') AS yes FROM event e WHERE e.club_id = $1
), s AS (
  SELECT count(*)::int AS created,
    count(*) FILTER (WHERE yes >= 5)::int AS five_yeses,
    count(*) FILTER (WHERE yes >= 5 AND ordered_at <= order_by)::int AS ordered,
    count(*) FILTER (WHERE yes >= 5 AND ordered_at <= order_by AND closed_at IS NOT NULL)::int AS closed
  FROM e
)
SELECT * FROM s;
