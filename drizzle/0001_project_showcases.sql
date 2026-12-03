ALTER TABLE projects ADD COLUMN details TEXT NOT NULL DEFAULT '{}';
--> statement-breakpoint
ALTER TABLE projects ADD COLUMN image_key TEXT;
--> statement-breakpoint
ALTER TABLE projects ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE projects ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 100;
--> statement-breakpoint
ALTER TABLE projects ADD COLUMN sphere INTEGER NOT NULL DEFAULT 1;
