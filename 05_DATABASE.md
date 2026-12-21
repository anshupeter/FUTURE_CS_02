# SQLite schema
Enable foreign_keys per connection. Migrations numbered and transactional. Use UTC ISO timestamps.
- investigations(id TEXT PK, created_at TEXT, source_label TEXT, sha256 TEXT, subject_redacted TEXT, sender_redacted TEXT, score INTEGER CHECK(score BETWEEN 0 AND 100), provisional_verdict TEXT, completeness TEXT, rules_version TEXT)
- evidence(id TEXT PK, investigation_id FK CASCADE, field TEXT, excerpt_redacted TEXT, provenance TEXT)
- findings(id TEXT PK, investigation_id FK CASCADE, rule_id TEXT, weight INTEGER, explanation TEXT, UNIQUE(investigation_id,rule_id))
- finding_evidence(finding_id FK CASCADE, evidence_id FK CASCADE, composite PK)
- reviews(id TEXT PK, investigation_id FK CASCADE, verdict TEXT, reason TEXT, created_at TEXT)
- reports(id TEXT PK, investigation_id FK CASCADE, created_at TEXT, review_id FK, report_version TEXT)
Index investigation foreign keys and created_at. Enforce verdict enum and cross-investigation evidence ownership in repository. Keep review history append-only; deletion removes related records. Do not persist raw body, attachment bytes or secrets.
