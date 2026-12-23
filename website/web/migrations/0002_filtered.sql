-- Messages the robot check stopped (hidden trap field filled in, or sent within 3 seconds of the
-- page opening) are kept with the reason here instead of being thrown away, so a real customer
-- caught by mistake is never lost. Empty = a normal inquiry. They are never emailed, stay out of
-- the dashboard's counts and list (status "Filtered" shows them) and are deleted after 30 days.
ALTER TABLE inquiries ADD COLUMN filtered TEXT NOT NULL DEFAULT '';
