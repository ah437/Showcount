-- number | Turnouts inside the range (aim for 80%)
SELECT round(100.0 * count(*) FILTER (WHERE in_range) / nullif(count(*), 0)) AS percent FROM reports.orders;
