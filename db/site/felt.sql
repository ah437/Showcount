-- How did the amount feel, next to where the slider was set?
SELECT CASE WHEN e.regret <= 2 THEN '1 to 2' WHEN e.regret <= 5 THEN '3 to 5' ELSE '6 to 20' END AS slider,
  count(*) FILTER (WHERE e.felt = 'too little')::int AS too_little, count(*) FILTER (WHERE e.felt = 'about right')::int AS about_right,
  count(*) FILTER (WHERE e.felt = 'too much')::int AS too_much
FROM event e JOIN club c ON c.id = e.club_id WHERE e.felt IS NOT NULL AND NOT c.sample GROUP BY 1 ORDER BY 1;
