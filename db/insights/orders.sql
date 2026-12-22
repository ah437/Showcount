-- How close was each order to what happened?
SELECT name, starts_at, yes, plates, came, extra, short, forecast_low, forecast_high,
  in_range, beat_usual, saved_cents, took_suggestion, felt
FROM event_score WHERE club_id = $1 ORDER BY starts_at;
