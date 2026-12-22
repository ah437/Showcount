-- bar | How did the amount feel, by slider setting?
SELECT CASE WHEN slider <= 2 THEN '1 to 2' WHEN slider <= 5 THEN '3 to 5' ELSE '6 to 20' END AS slider,
  count(*) FILTER (WHERE felt = 'too little') AS "Too little", count(*) FILTER (WHERE felt = 'about right') AS "About right", count(*) FILTER (WHERE felt = 'too much') AS "Too much"
FROM reports.orders WHERE felt IS NOT NULL GROUP BY 1 ORDER BY 1;
