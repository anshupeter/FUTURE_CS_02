# Detection rules v1.0
All weights are heuristic. Each rule fires once per email, with multiple evidence references permitted. Group caps: authentication 30, identity 35, language 35, URLs 40, attachments 30. Score = min(100, sum of capped group totals). 0–29 Safe (low observed risk), 30–59 Suspicious, 60–100 Phishing (provisional). Missing critical evidence forces review and prevents automatic Safe. Analyst final verdict separate.
|ID|Group|Weight|Trigger|
|---|---|---:|---|
|PH-001|auth|15|Recorded SPF fail|
|PH-002|auth|10|Recorded DKIM fail|
|PH-003|auth|25|Recorded DMARC fail|
|PH-004|identity|15|From and Reply-To registrable domains differ|
|PH-005|identity|20|Claimed brand differs from configured legitimate domain|
|PH-006|language|10|Urgency or threat phrases|
|PH-007|language|5|Generic greeting|
|PH-008|language|25|Request for password or OTP|
|PH-009|URL|20|IP literal host|
|PH-010|URL|5|HTTP scheme|
|PH-011|URL|10|Known shortener from versioned local list|
|PH-012|URL|20|Displayed URL domain differs from actual target|
|PH-013|attachment|25|Risky extension such as exe, js, scr|
|PH-014|attachment|20|Deceptive double extension such as pdf.exe|
|PH-015|identity|20|Lookalike of configured brand domain|
|PH-016|URL|10|Punycode host|
|PH-017|language|15|Payment or bank-change request|
|PH-018|URL|15|Userinfo or encoded host obfuscation|
Authentication-Results is an assertion, not independent verification. Only score failures from a configured trusted receiving boundary; otherwise show unverified observation. No DNS or cryptographic verification claimed. Forwarding and legitimate vendors can cause mismatches. Unicode, shorteners and HTTP alone do not prove phishing. Store matched excerpt, field, rule version and explanation. Unknown or unsupported fields remain unknown.
