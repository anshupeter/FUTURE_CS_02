# Phishing Detection & Awareness Report — Future Interns Task 2

- **Project**: PhishGuard (`FUTURE_CS_02`)
- **Date**: 2026-12-21
- **Rule Set Version**: `1.0`
- **Scope**: Local, single-analyst, offline email investigation workbench (not a production client engagement or remote service).

## 1. Executive Summary (Verified Software Status)

| Check | Status | Details |
|---|---|---|
| TypeScript & Vite build | Passed | `npm run build` (`tsc && vite build client`) exited `0` |
| Lint | Passed | `npm run lint` (`eslint client server shared.ts`) exited `0` |
| SQLite migration | Passed | `npm run db:migrate` exited `0` (native `better-sqlite3` 12.11.1, Node 24 ABI 137) |
| Unit tests | Passed | 2 files, 22 tests (`server/unit.test.ts`, `server/rules.test.ts`) |
| Integration tests | Passed | 2 files, 4 tests (`server/repository.test.ts`, `server/api.test.ts`) |
| Playwright UI (synthetic) | Passed | 1 workflow across 6 widths (`320`–`1920px`) in Light and Dark themes |
| Live-backend QA & a11y | Passed | Real Express + Mailparser + SQLite; 0 external requests, 0 contrast failures, 0 unlabeled controls |
| Real-sample evaluation | Pending | No authorized real samples supplied; **no empirical precision/recall claimed** |

## 2. Methodology

- **Offline parsing**: Inbound `.eml`, `.txt`, and pasted messages are processed in memory by a bounded worker thread (`server/bounded.ts`, `server/worker.mjs`) with limits of 2 MiB raw size, 100 MIME parts, 200,000 text characters, 500 URLs, and a 5-second timeout. HTML is parsed inertly with `parse5`; no remote images, DNS lookups, HTTP requests, or archive extractions are performed.
- **Trusted authentication caveat**: `Authentication-Results` headers earn points only when a single matching trusted receiver domain is configured in Settings and present once in the header.
- **Explainable scoring**: Rule set `1.0` evaluates 18 deterministic rules across five capped groups (`auth` 30, `identity` 35, `language` 35, `URL` 40, `attachment` 30) capped at 100 total. Thresholds: `<30` low observed risk (`Safe` only when critical evidence is present, otherwise `Review required`), `30–59` `Suspicious`, `60+` provisional `Phishing`.
- **Privacy & separation of verdicts**: `server/privacy.ts` redacts addresses, query parameters, tokens, and secrets before persistence and PDFKit export. Provisional findings are stored separately from analyst verdicts and rationales.

## 3. Verified Synthetic Case Example

- **Case ID**: `SYN-001` (synthetic fixture — **not** real-world evaluation data)
- **Observed indicators**: Sender `example[.]org`, reply-to `example[.]com`, generic greeting, urgency, OTP/credential request, unencrypted HTTP link whose displayed domain (`example[.]com`) differs from its destination (`example[.]org`), untrusted SPF fail (`0` auth points).
- **Score breakdown**: `auth` 0/30, `identity` 15/35, `language` 35/35 (raw 40 capped), `URL` 25/40, `attachment` 0/30 → **75 / 100** (provisional `Phishing`).
- **Evidence gap**: Unverified authentication.
- **Visual evidence**: [live-light-1440.png](evidence/live-light-1440.png), [live-dark-1440.png](evidence/live-dark-1440.png), [synthetic.pdf](evidence/synthetic.pdf).

## 4. Real Sample Evaluation (Pending)

Record permitted public samples in [evaluation_template.csv](evaluation_template.csv) with provenance, original SHA-256, permission notes, expected label, observed score, provisional verdict, and independent manual review before adding any confusion matrix, precision, or recall figures here.

## 5. Limitations

- English phrase list, exact display-name tokens, single-character brand lookalike checks, and shortener list have limited coverage.
- Forwarding and third-party payment/notification vendors can produce false positives.
- Automated redaction can miss contextual personal identifiers; always preview exported PDFs before sharing.
- No machine learning, threat-intelligence reputation lookup, or cryptographic DKIM verification is performed.

## 6. Employee Awareness Guidance

See [11_AWARENESS.md](11_AWARENESS.md) for the checklist covering sender verification, out-of-band confirmation, link inspection, and attachment handling.
