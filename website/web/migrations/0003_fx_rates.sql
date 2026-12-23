-- Daily exchange rates (European Central Bank, via Frankfurter): one row, US$ per currency.
CREATE TABLE IF NOT EXISTS fx_rates (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  date TEXT NOT NULL,
  rates TEXT NOT NULL,
  fetched_at TEXT NOT NULL
);
