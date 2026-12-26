CREATE TABLE IF NOT EXISTS totals (
  day TEXT NOT NULL,
  product TEXT NOT NULL CHECK(product IN ('website','menumoir','hairstills')),
  metric TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY(day, product, metric)
) WITHOUT ROWID;
