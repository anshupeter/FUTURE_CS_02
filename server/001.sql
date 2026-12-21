CREATE TABLE investigations(
 id TEXT PRIMARY KEY,created_at TEXT NOT NULL,source_label TEXT NOT NULL,sha256 TEXT NOT NULL,
 subject_redacted TEXT NOT NULL,sender_redacted TEXT NOT NULL,score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 100),
 provisional_verdict TEXT NOT NULL CHECK(provisional_verdict IN ('Safe','Suspicious','Phishing','Review required')),
 completeness TEXT NOT NULL,rules_version TEXT NOT NULL);
CREATE TABLE evidence(id TEXT PRIMARY KEY,investigation_id TEXT NOT NULL REFERENCES investigations ON DELETE CASCADE,
 field TEXT NOT NULL,excerpt_redacted TEXT NOT NULL,provenance TEXT NOT NULL);
CREATE TABLE findings(id TEXT PRIMARY KEY,investigation_id TEXT NOT NULL REFERENCES investigations ON DELETE CASCADE,
 rule_id TEXT NOT NULL,weight INTEGER NOT NULL,explanation TEXT NOT NULL, UNIQUE(investigation_id,rule_id));
CREATE TABLE finding_evidence(finding_id TEXT REFERENCES findings ON DELETE CASCADE,evidence_id TEXT REFERENCES evidence ON DELETE CASCADE,PRIMARY KEY(finding_id,evidence_id));
CREATE TRIGGER same_owner BEFORE INSERT ON finding_evidence
WHEN (SELECT investigation_id FROM findings WHERE id=new.finding_id) != (SELECT investigation_id FROM evidence WHERE id=new.evidence_id)
BEGIN SELECT RAISE(ABORT,'Ownership mismatch'); END;
CREATE TABLE reviews(id TEXT PRIMARY KEY,investigation_id TEXT NOT NULL REFERENCES investigations ON DELETE CASCADE,
 verdict TEXT NOT NULL CHECK(verdict IN ('Safe','Suspicious','Phishing')),reason TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE TABLE reports(id TEXT PRIMARY KEY,investigation_id TEXT NOT NULL REFERENCES investigations ON DELETE CASCADE,
 created_at TEXT NOT NULL,review_id TEXT NOT NULL REFERENCES reviews ON DELETE CASCADE,report_version TEXT NOT NULL);
CREATE INDEX recent ON investigations(created_at);
CREATE INDEX evidence_case ON evidence(investigation_id);
CREATE INDEX review_case ON reviews(investigation_id,created_at);
CREATE INDEX report_case ON reports(investigation_id,created_at);
CREATE INDEX report_review ON reports(review_id);
CREATE INDEX linked ON finding_evidence(evidence_id);
PRAGMA user_version=1;
