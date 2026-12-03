CREATE TABLE projects (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  showreel INTEGER NOT NULL DEFAULT 0,
  embed TEXT,
  video_key TEXT,
  cover_key TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
