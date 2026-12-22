-- bar | How far do new groups get?
SELECT step, groups FROM (
  SELECT 1 AS n, 'Started' AS step, count(*) AS groups FROM reports.groups
  UNION ALL SELECT 2, 'Made an event', count(*) FROM reports.groups WHERE events > 0
  UNION ALL SELECT 3, 'Locked an order', count(*) FROM reports.groups WHERE orders > 0
  UNION ALL SELECT 4, 'Saw how it went', count(*) FROM reports.groups WHERE scored > 0
  UNION ALL SELECT 5, 'Did it again', count(*) FROM reports.groups WHERE scored > 1) s ORDER BY n;
