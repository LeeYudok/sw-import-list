// SQLite 스키마. 바꿀 때는 SCHEMA_VERSION 을 올리고 migrate() 에 단계를 더한다.
export const SCHEMA_VERSION = 1;

export const SCHEMA_V1 = `
CREATE TABLE IF NOT EXISTS catalog (
  sw_id       TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  kind        TEXT NOT NULL,
  ecosystem   TEXT NOT NULL,
  parent      TEXT,
  purpose     TEXT NOT NULL,
  source_url  TEXT NOT NULL,
  latest_ver  TEXT NOT NULL,
  latest_date TEXT NOT NULL,
  checked_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS installations (
  id             TEXT PRIMARY KEY,
  sw_id          TEXT NOT NULL REFERENCES catalog(sw_id),
  os             TEXT NOT NULL CHECK (os IN ('windows', 'macos', 'linux')),
  arch           TEXT NOT NULL,
  zone           TEXT NOT NULL CHECK (zone IN ('airgap', 'local')),
  installed_ver  TEXT NOT NULL,
  installed_date TEXT NOT NULL,
  status         TEXT NOT NULL CHECK (status IN ('latest', 'update', 'staged', 'custom')),
  staged_ver     TEXT,
  evidence       TEXT NOT NULL,
  active         INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  updated_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS installations_sw_id ON installations (sw_id);

CREATE TABLE IF NOT EXISTS events (
  seq       INTEGER PRIMARY KEY AUTOINCREMENT,
  ts        TEXT NOT NULL,
  action    TEXT NOT NULL,
  target_id TEXT NOT NULL,
  name      TEXT NOT NULL,
  from_ver  TEXT NOT NULL,
  to_ver    TEXT NOT NULL,
  note      TEXT NOT NULL
);
`;
