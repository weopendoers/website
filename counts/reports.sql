-- Run each statement separately. Exclude the partial launch and QA date, 2026-12-26 UTC.
-- Last 28 complete dates, by host and overall. Never add browser counts across hosts.
WITH eligible AS (
  SELECT * FROM totals WHERE day > '2026-12-26'
  AND day >= date('now','-28 days') AND day < date('now')
)
SELECT product,metric,sum(n) AS observations,count(*) AS days_with_counts
FROM eligible GROUP BY product,metric
UNION ALL
SELECT 'all',metric,sum(n),count(DISTINCT day) FROM eligible
WHERE metric IN ('page_view','session_start','workflow_complete','workflow_failed')
GROUP BY metric ORDER BY product,metric;

-- DAU and coverage. Missing dates are not zero. A received count of 1000 may be capped.
SELECT day,product,metric,n FROM totals
WHERE day > '2026-12-26' AND day < date('now')
AND metric IN ('active_day','received','first_seen','return_day') ORDER BY day DESC,product;

-- Calendar weeks and months fully inside launch and the 90-day retention window.
SELECT product,date(day,'weekday 0','-6 days') AS monday,sum(n) AS wau
FROM totals WHERE metric='active_week' GROUP BY product,monday
HAVING monday > '2026-12-26' AND monday >= date('now','-89 days')
AND date(monday,'+7 days') <= date('now') ORDER BY monday DESC;
SELECT product,date(day,'start of month') AS month,sum(n) AS mau
FROM totals WHERE metric='active_month' GROUP BY product,month
HAVING month > '2026-12-26' AND month >= date('now','-89 days')
AND date(month,'+1 month') <= date('now') ORDER BY month DESC;

-- Missing returns remain NULL. Check outages before interpreting.
WITH offsets(d) AS (VALUES(1),(7),(30))
SELECT a.product,a.day AS cohort,d,a.n AS first_seen,r.n AS returns,
 round(100.0*r.n/a.n,1) AS percent
FROM totals a CROSS JOIN offsets
LEFT JOIN totals r ON r.product=a.product AND r.day=date(a.day,'+'||d||' days')
 AND r.metric='retained_d'||d
WHERE a.metric='first_seen' AND a.day > '2026-12-26'
AND date(a.day,'+'||d||' days')<date('now')
ORDER BY cohort DESC,a.product,d;

-- Operational coverage includes QA and the current date.
SELECT min(day) AS oldest,max(day) AS newest FROM totals;
