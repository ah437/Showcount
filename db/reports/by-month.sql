-- line | Is the advice getting better?
SELECT date_trunc('month', closed_at)::date AS month, round(100.0 * count(*) FILTER (WHERE beat_usual) / count(*)) AS "Beat feeding every yes, %",
  round(100.0 * count(*) FILTER (WHERE short > 0) / count(*)) AS "Ran short, %"
FROM reports.orders GROUP BY 1 ORDER BY 1;
