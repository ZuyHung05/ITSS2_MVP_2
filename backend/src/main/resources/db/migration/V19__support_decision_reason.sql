-- Keep TL cancellation and reassignment reasons in the private audit stream.
ALTER TABLE support_event ADD COLUMN reason TEXT;
