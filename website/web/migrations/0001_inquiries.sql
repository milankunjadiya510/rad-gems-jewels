-- Every form fill sent with the Send buttons or the Private selection card (worker/index.js).
-- Rows older than 12 months are deleted every night (scheduled handler in worker/index.js).
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,                 -- ISO time, UTC
  form TEXT NOT NULL,                       -- contact | trade | custom | selection
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  interest TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  page TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  mail_status TEXT NOT NULL DEFAULT 'pending', -- pending | sent | failed
  done INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS inquiries_created ON inquiries (created_at);
