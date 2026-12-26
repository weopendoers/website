-- Last 28 complete dates. Sum page views, sessions and workflows across hosts if useful.
SELECT product, metric, sum(n) AS observations, count(*) AS days_with_counts
FROM totals WHERE day >= date('now','-28 days') AND day < date('now')
GROUP BY product,metric ORDER BY product,metric;

-- DAU and coverage. Missing dates are not zero.
SELECT day,product,metric,n FROM totals
WHERE metric IN ('active_day','received','first_seen','return_day') ORDER BY day DESC,product;

-- Calendar weeks (Monday start) and months. Exclude partial periods.
SELECT product,date(day,'weekday 0','-6 days') AS monday,sum(n) AS wau
FROM totals WHERE metric='active_week' GROUP BY product,monday ORDER BY monday DESC;
SELECT product,substr(day,1,7) AS month,sum(n) AS mau
FROM totals WHERE metric='active_month' GROUP BY product,month ORDER BY month DESC;

-- Missing returns remain NULL. Check outages before interpreting.
WITH offsets(d) AS (VALUES(1),(7),(30))
SELECT a.product,a.day AS cohort,d,a.n AS first_seen,r.n AS returns,
 round(100.0*r.n/a.n,1) AS percent
FROM totals a CROSS JOIN offsets
LEFT JOIN totals r ON r.product=a.product AND r.day=date(a.day,'+'||d||' days')
 AND r.metric='retained_d'||d
WHERE a.metric='first_seen' AND date(a.day,'+'||d||' days')<date('now')
ORDER BY cohort DESC,a.product,d;

SELECT min(day) AS oldest,max(day) AS newest FROM totals;
