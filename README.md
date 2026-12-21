# PhishGuard (`FUTURE_CS_02`)

**An offline, explainable email investigation workbench built for Future Interns Cyber Security Task 2 (2026).**

PhishGuard helps a single analyst inspect suspicious emails locally, trace every match across 18 deterministic detection rules, and record an independent verdict backed by sanitized evidence. Provisional risk scores and analyst decisions are always stored separately so human judgment remains the final authority.

[Project Report (PDF)](evidence/PhishGuard-report.pdf) · [Report Source](FINAL_REPORT.md) · [Synthetic Case Export](evidence/synthetic.pdf) · [Detection Rules](04_RULES.md) · [Awareness Checklist](11_AWARENESS.md)

![PhishGuard three-panel investigation workspace displaying six findings for a synthetic phishing email in light mode](evidence/live-light-1440.png)

[Dark Mode](evidence/live-dark-1440.png) · [Mobile View](evidence/Dark390.png) · [Evaluation Record](EVALUATION.md)

---

## Core Design Principles

- **100% offline analysis** — No external APIs, DNS lookups, reputation queries, remote image loading, or model inference.
- **Explainable by default** — Every point traces to a versioned rule (`v1.0`), a capped scoring group, and sanitized supporting evidence.
- **Defensive parsing** — Untrusted email source runs inside a bounded worker thread with strict size, MIME, text, URL, and time limits. Attachments are never opened, unpacked, or executed.
- **Privacy first** — Email addresses, query parameters, tokens, and secrets are redacted before persistence and PDF export. URLs are defanged and rendered strictly as inert text.
- **Human in the loop** — Missing critical headers block automatic `Safe` classifications and trigger `Review required`.

---

## Demonstration Overview

In the included synthetic case, a message requests a one-time code under time pressure while displaying a different domain than its link destination:

- **Score**: `75 / 100` (provisional `Phishing`) after group caps
- **Matched findings**: 6 deterministic rules
- **Authentication handling**: The recorded SPF failure contributes `0` points because the receiving gateway is unverified
- **Benign control**: Removing trust in the receiver keeps a benign message at `0` points, but shifts its classification from `Safe` to `Review required`

> **Note on evaluation scope:** All published screenshots, PDFs, and sample metrics come from **synthetic test fixtures**. No real-world phishing accuracy, precision, or recall has been measured. See [EVALUATION.md](EVALUATION.md) for intake rules and status.

---

## Quick Start

### Prerequisites

- **Node.js 24** and **npm**
- A compatible native build of **`better-sqlite3`** (matching Node headers and a C++ toolchain may be required if a prebuilt binary is unavailable)
- **Google Chrome** (required only for browser tests)

### Install & Run

Run these commands from the repository root using an approved package source or prepared offline cache:

```sh
npm ci
npm run db:migrate
npm run dev
```

Open **http://127.0.0.1:5173** in your browser. Vite proxies `/api` requests to the local Express server on **http://127.0.0.1:3001**.

> **Local-only security boundary:** Both services bind strictly to loopback (`127.0.0.1`). There is no authentication layer or hosted deployment mode. Data is persisted locally in `phishguard.sqlite` at the project root.

<details>
<summary>Offline &amp; native binding note</summary>

The repository excludes installed dependencies and compiled native binaries. The lockfile was verified in a clean directory using `npm ci --offline --ignore-scripts` together with a separately supplied Windows x64 Node 24 native binding for `better-sqlite3`. Email analysis itself requires no network access.

</details>

---

## Investigation Workflow

1. **Configure optional context (Settings)**  
   Add known brand domains and, if applicable, a trusted receiving gateway. Only trust a receiver whose upstream mail gateway strips forged headers and inserts its own `Authentication-Results` entry—a matching header string alone cannot prove authenticity.

2. **Submit a message**  
   Upload a permitted `.eml` or `.txt` file or paste raw source (remove private details first). Parsing executes in memory inside an isolated worker enforcing:

   | Constraint | Limit |
   | --- | --- |
   | Raw input size | `2 MiB` |
   | MIME parts (conservative) | `100` |
   | Extracted text | `200,000` characters |
   | Extracted URLs | `500` |
   | Processing deadline | `5` seconds |

   Attachment metadata is inspected safely without extracting archives or executing payloads.

3. **Inspect findings & evidence gaps**  
   Expand each matched rule to review sanitized evidence, and check the **Evidence gaps** banner for missing or unverified signals. Use **`Ctrl+K` / `Cmd+K`** for quick keyboard navigation.

   - Each rule scores at most once.
   - Five category caps constrain the final score to **`0–100`**.
   - **Below `30`**: Low observed risk (`Safe` only when critical evidence is present; otherwise `Review required`)
   - **`30–59`**: `Suspicious`
   - **`60+`**: Provisional `Phishing`

4. **Record a review & export**  
   Save an analyst verdict with a written rationale, preview the formatted report, and export a PDF. Automated redaction can miss contextual names or secrets, so **always review every export before sharing**. Deleting a case cascades through all dependent database records; previously exported PDFs and external backups remain separate.

---

## Verification

Run the project checks from the repository root:

```sh
npm run lint
npm test
npm run test:integration
npm run build
npm run test:ui
```

| Check | Coverage |
| --- | --- |
| `npm run lint` | ESLint across `client/`, `server/`, and `shared.ts` |
| `npm test` | 22 unit tests covering rule logic, scoring caps, redaction, and URL normalization |
| `npm run test:integration` | 5 integration tests running the real API, parser worker, and in-memory SQLite |
| `npm run build` | TypeScript compilation and Vite production bundle |
| `npm run test:ui` | Playwright workflow across 6 viewport widths in Light and Dark themes |

All release checks passed on **Windows** with **Node.js 24.18.1**. Playwright uses intercepted synthetic responses and refreshes the screenshots and sample PDF in `evidence/`. The `live-light-1440.png` and `live-dark-1440.png` captures were produced against a live local backend.

---

## Project Structure

```text
PhishGuard/
├── client/        # React, Vite, TypeScript, and Tailwind workbench UI
├── server/        # Express API, Mailparser worker, rules engine, SQLite migrations, PDFKit export, tests
├── shared.ts      # Shared types, scoring caps, and rule version constants
└── evidence/      # Sanitized synthetic screenshots and sample PDFs
```

Keep original email samples, private provenance notes, and unreviewed exports outside the repository tree.

---

## Known Limitations

- Detection relies on a bounded English phrase list, user-configured brand domains, and a local URL shortener list.
- Email forwarding services and third-party payment or notification vendors can trigger false positives.
- No DNS resolution, threat-intelligence reputation checks, cryptographic DKIM signature validation, or machine learning inference is performed.
