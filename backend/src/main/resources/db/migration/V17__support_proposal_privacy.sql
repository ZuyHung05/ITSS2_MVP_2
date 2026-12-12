ALTER TABLE support_post ADD COLUMN proposed_offer_id UUID REFERENCES support_offer(id);
CREATE INDEX idx_support_proposal_offer ON support_post(proposed_offer_id) WHERE proposed_offer_id IS NOT NULL;
