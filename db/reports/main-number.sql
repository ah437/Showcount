-- number | Orders that beat feeding every yes
SELECT round(100.0 * count(*) FILTER (WHERE beat_usual) / nullif(count(*), 0)) AS percent FROM reports.orders;
