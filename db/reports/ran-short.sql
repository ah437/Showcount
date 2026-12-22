-- number | Events that ran short (stop at 25%)
SELECT round(100.0 * count(*) FILTER (WHERE short > 0) / nullif(count(*), 0)) AS percent FROM reports.orders;
