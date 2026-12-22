-- Questions I'd ask of the real database. Run: sqlite3 data/showcount.db < docs/queries.sql
-- Sample groups are always left out.

-- 1. How far do events get?
SELECT count(*) AS created,
  sum((SELECT count(*) FROM guest g WHERE g.event_id=e.id AND g.answer='going')>=5) AS five_yeses,
  sum(check_sent_at IS NOT NULL) AS checked,
  sum(ordered_at<=order_by) AS ordered_on_time,
  sum(closed_at IS NOT NULL) AS closed
FROM event e JOIN club c ON c.id=e.club_id WHERE c.sample=0;

-- 2. Do groups come back? Share with a second event within 60 days of closing their first
WITH first AS (SELECT club_id, min(closed_at) AS t FROM event WHERE closed_at IS NOT NULL GROUP BY club_id)
SELECT count(*) AS groups_with_one_closed,
  sum(EXISTS(SELECT 1 FROM event e WHERE e.club_id=f.club_id AND e.created_at>f.t AND e.created_at<=f.t+60*86400000)) AS came_back
FROM first f JOIN club c ON c.id=f.club_id WHERE c.sample=0;

-- 3. Which check question gets answers people keep?
SELECT version, count(*) AS asked, sum(check_answer IS NOT NULL) AS answered,
  sum((check_answer='yes' AND came=1) OR (check_answer='no' AND came=0)) AS kept_their_word
FROM guest g JOIN event e ON e.id=g.event_id JOIN club c ON c.id=e.club_id
WHERE g.version IS NOT NULL AND e.closed_at IS NOT NULL AND c.sample=0 GROUP BY version;

-- 4. Was the forecast range right, and did people take the suggestion?
WITH t AS (SELECT e.*, e.walked_in+(SELECT count(*) FROM guest g WHERE g.event_id=e.id AND g.came=1) AS came FROM event e JOIN club c ON c.id=e.club_id WHERE e.closed_at IS NOT NULL AND c.sample=0)
SELECT count(*) AS events, sum(came BETWEEN forecast_low AND forecast_high) AS in_range, sum(came>ordered_packs*feeds) AS ran_short,
  (SELECT count(*) FROM activity WHERE name='order_locked_as_suggested') AS took_suggestion, (SELECT count(*) FROM activity WHERE name='order_locked_changed') AS changed_it FROM t;
