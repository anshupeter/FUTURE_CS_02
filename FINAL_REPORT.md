# Phishing Detection & Awareness Report

**Future Interns Cyber Security Task 2 · 2026**

PhishGuard · FUTURE_CS_02 · Prepared by @anshupeter · 21 December 2026 · Rules v1.0

## Executive summary

A synthetic payment request scored **75/100**. The strongest evidence was a request for a one-time code combined with a misleading destination. A benign meeting notice scored **0/100** with and without trusted authentication results. Only the trusted configuration supported a provisional Safe verdict.

These are software demonstrations using project-created fixtures. No customer messages, live attachments or independent real-world labels were used. No client engagement or detection accuracy is claimed.

## Method

The local workbench accepts EML, TXT and pasted source. A bounded worker parses MIME and inspects inert text, sender domains, recorded authentication results, destinations and attachment metadata. Processing is limited to 2 MiB, 100 MIME parts, 200,000 extracted characters, 500 URLs and five seconds. It does not follow links or execute attachments.

Each of 18 rules fires at most once. Caps are 30 for authentication, 35 for identity, 35 for language, 40 for URLs and 30 for attachments. The total is limited to 100. A score below 30 indicates low observed risk only with sufficient evidence. Scores from 30 to 59 indicate Suspicious and 60 or above indicate provisional Phishing. Missing critical evidence blocks automatic Safe.

## Evidence appendix

### SYN-001 · Payment confirmation

Project-created synthetic fixture, 21 December 2026. Source is [ui.spec.ts](ui.spec.ts). The [sample PDF](evidence/synthetic.pdf) records a simulated Phishing review. The [live workbench capture](evidence/live-light-1440.png) shows the equivalent scenario before review.

| Evidence | Rule | Raw points |
|---|---|---:|
| Sender example[.]org and reply address at example[.]com | PH-004 | 15 |
| Immediate action requested | PH-006 | 10 |
| Generic greeting | PH-007 | 5 |
| Request for a one-time code | PH-008 | 25 |
| HTTP destination | PH-010 | 5 |
| Displayed example[.]com leads to example[.]org | PH-012 | 20 |

Language contributes 35 of 40 raw points. Identity contributes 15 and URLs contribute 25. The unverified SPF failure contributes zero. No attachment indicator was observed. Total **75/100**, provisional **Phishing**.

The sender pressures the reader to disclose a code and offers a link that points somewhere unexpected. Do not reply or use the link. Verify the payment through a known finance contact and report the message.

### SYN-002 · Meeting notes

Project-created benign control, 21 December 2026. Source is [server/api.test.ts](server/api.test.ts). The message from example[.]org announces a meeting. It contains no links, attachment or request for money or credentials.

With the synthetic receiver mx[.]example[.]org configured and recorded SPF, DKIM and DMARC passes, the API returned **0/100, Safe**. Without that trust setting the same message returned **0/100, Review required**. Neither run recorded an analyst verdict. The expected benign label comes from fixture design. Authentication headers are assertions and can be forged.

## Verification and limitations

Lint, migration, TypeScript and Vite build, 22 unit tests, 5 integration tests and one synthetic Playwright workflow passed. The browser workflow covered 320, 390, 768, 1024, 1440 and 1920 pixel widths in light and dark themes. Test counts measure software behavior only.

The English phrase list and brand matching have limited coverage. Vendors and forwarding can trigger mismatches. Automatic redaction can miss private information. Manually review every export. No authorized real sample set was provided. Real-world evaluation, confusion matrix, precision and recall remain outstanding.

## Employee guidance

Pause before responding to urgency. Confirm requests through a known contact, use official bookmarks, and never send passwords or verification codes. Report suspicious mail through the approved channel. If you clicked, notify IT immediately. If you entered credentials, change them from a trusted device and ask IT to revoke sessions. If you ran a file, follow IT isolation guidance.

## References

[Rules v1.0](04_RULES.md) · [Employee checklist](11_AWARENESS.md) · [Evaluation record](EVALUATION.md) · [Collection policy](14_DATASET_EVIDENCE.md)
