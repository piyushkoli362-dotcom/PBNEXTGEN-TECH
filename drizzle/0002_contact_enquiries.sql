CREATE TABLE enquiries (
  id TEXT PRIMARY KEY NOT NULL,
  sender TEXT NOT NULL,
  email TEXT NOT NULL,
  brief TEXT NOT NULL,
  created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX enquiries_created ON enquiries(created_at DESC);
