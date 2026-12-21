# Product requirements
## Goal
Help a security analyst explain phishing risks to nontechnical employees. Accept EML, raw email text and TXT; parse MIME safely; show header, sender, body, URL and attachment metadata; generate evidence-backed rule findings; calculate provisional risk; support manual review and PDF export.
## Scope
Local single-user MVP. No ML, LLM, external reputation calls, live browsing, attachment execution, automatic email blocking or SMTP. No authentication required while strictly loopback-only.
## Acceptance
Every finding has rule ID, evidence, explanation and mitigation. Missing data is unknown, not pass. Safe means low observed risk, never guaranteed. Analyst can override with reason. Dashboard counts derive from stored investigations. Report includes limitations and awareness guidance. Empty, malformed and oversized inputs handled safely.
