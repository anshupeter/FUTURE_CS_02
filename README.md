# PhishGuard

**A local-first phishing analysis and analyst review workbench for email investigations.**

PhishGuard parses pasted text or `.eml` files, extracts indicators from headers, content, links, and attachment metadata, applies a capped heuristic rule set, and stores findings in a local SQLite database. Analysts can review each result, record a decision, generate a PDF report, and use the awareness module for training.

> PhishGuard is a decision-support tool, not a replacement for incident-response or email-security systems. It does not open links, execute files, or send message data to third-party services.

![PhishGuard overview - light theme](evidence/live-light-1440.png)

## Why PhishGuard

- Investigate suspicious email without uploading it to an external service.
- Separate provisional risk scoring from human review.
- Preserve redacted evidence, rule matches, and review history.
- Generate self-contained PDF reports for approved local or training use.
- Work in a responsive React interface with light, dark, and system themes.

## Core Features

### Investigation workflow

- Analyze raw email text or upload one `.eml` file.
- Review sender, subject, reply-to domain, authentication data, URLs, attachments, and extracted body text.
- Inspect matched rules with supporting evidence and recommended mitigation.
- Record an analyst verdict: **Safe**, **Suspicious**, or **Phishing**.
- Search and filter investigation history by verdict or keyword.
- Delete cases and automatically cascade dependent evidence, findings, reviews, and reports.

### Heuristic analysis

PhishGuard uses rule-based analysis organized into four capped groups:

| Group | Maximum score contribution |
|---|---:|
| Authentication | 30 |
| Identity | 35 |
| Language | 35 |
| URL | 40 |
| Attachment | 30 |

The final score is capped at 100:

- **0-29:** Safe when evidence is complete
- **30-59:** Suspicious
- **60-100:** Phishing
- **Review required:** Missing critical evidence prevents a low-risk safe classification

Rules cover conditions such as SPF/DKIM/DMARC failures, reply-to mismatches, brand lookalikes, urgent language, credential requests, suspicious URLs, encoded destinations, and executable or disguised attachments.

### Privacy and redaction

- Maximum input size: **2 MiB**
- Processing is bounded to 128 MB for the worker and 5 seconds per analysis
- Raw message content is not retained as the primary database record
- Subjects, sender domains, evidence excerpts, and analyst rationale are sanitized
- URLs, addresses, private-looking values, and numeric sequences are redacted in stored/report output
- Secure-delete mode is enabled for SQLite
- No link visits or attachment execution occur

### PDF reporting

Reviewed cases can produce an A4 PDF containing the:

- Case identifier and source type
- Rule-based score and provisional verdict
- Analyst decision and rationale
- Evidence gaps and matched findings
- Employee-response checklist
- Redacted evidence appendix

PDF export is available only after a case has received an analyst review.

### Security boundaries

The API is designed for local use only:

- API binds to `127.0.0.1`
- Cross-origin and cross-site requests are rejected
- Helmet security headers are enabled
- JSON and upload limits are enforced
- Zod validates request parameters and configuration
- A 150-request-per-minute rate limit is applied to API routes
- UUID and SQLite foreign-key constraints protect case integrity

## Interface

| Area | Purpose |
|---|---|
| Overview | Dashboard totals and recent investigations |
| New investigation | Paste source text or upload `.eml` |
| Workbench | Findings, evidence, links, attachments, and analyst review |
| History | Searchable investigation queue |
| Rules | Complete rule catalog and score caps |
| Reports | Reviewed-case PDF reports |
| Awareness | Interactive phishing-awareness exercises |
| Settings | Theme and organization-specific analysis configuration |

![PhishGuard overview - dark theme](evidence/live-dark-1440.png)

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router 7, Tailwind CSS 4, Recharts |
| Backend | Node.js, Express 5 |
| Analysis | Worker threads, mailparser, parse5, tldts |
| Data | SQLite through better-sqlite3 |
| Reports | PDFKit |
| Validation | Zod |
| Tests | Vitest, Supertest, Playwright |
| Tooling | TypeScript 5.9, Vite 8, ESLint 9 |

## Project Structure

```text
PhishGuard/
├── client/
│   ├── main.tsx          # React application and routes
│   ├── resources.tsx     # Awareness and report views
│   ├── data.ts           # API client and data hooks
│   └── style.css         # Application styling
├── server/
│   ├── api.ts            # Express routes and request validation
│   ├── bounded.ts        # Worker-thread timeout/resource boundary
│   ├── parser.ts         # .eml/text parsing
│   ├── rules.ts          # Heuristic scoring engine
│   ├── repository.ts      # SQLite repository layer
│   ├── report.ts         # PDF report generation
│   ├── privacy.ts        # Redaction helpers
│   └── 001.sql           # Initial database schema
├── evidence/              # Screenshots and generated evidence
├── shared.ts              # Shared types, rule limits, and constants
├── ui.spec.ts             # Browser and PDF end-to-end test
└── package.json           # Workspace scripts
```

## Prerequisites

- Node.js 20 or newer
- npm
- Windows PowerShell or another supported terminal
- Google Chrome or a compatible Chromium installation for Playwright UI tests

## Installation

From the repository root:

```powershell
npm install
```

The npm workspace includes the client and server packages. Database migrations run automatically when the server opens `phishguard.sqlite`.

To initialize or migrate the database explicitly:

```powershell
npm run db:migrate
```

## Running the Project

Start the API and Vite development server together:

```powershell
npm run dev
```

Open:

- Application: `http://127.0.0.1:5173`
- API health check: `http://127.0.0.1:3001/api/v1/health`

The Vite server proxies `/api` requests to the Express server on port `3001`.

## Configuration

The Settings page allows an analyst to configure organization-specific context:

- **Boundary domain:** The receiving organization's domain for trusted authentication-result assertions.
- **Brand mappings:** Up to 50 brand-name/domain pairs used for display-name and lookalike checks.

Authentication failures are treated as evidence only when the configured boundary appears as the receiving assertion. Plain pasted text is therefore marked incomplete unless independently supplied evidence is available.

Configuration is sent with each investigation and is not stored in the SQLite investigation record.

## Build

Create a production build:

```powershell
npm run build
```

The client build is generated by Vite. Start the Express API separately with:

```powershell
npx tsx server/main.ts
```

The API currently serves JSON only; in a deployment, serve the Vite build with a static host or reverse proxy configured to preserve the `/api` route.

## Testing

Run unit and rule tests:

```powershell
npm test
```

Run repository and API integration tests:

```powershell
npm run test:integration
```

Run the browser and PDF workflow test:

```powershell
npm run test:ui
```

Run lint and TypeScript validation:

```powershell
npm run lint
npx tsc --noEmit
```

The UI test verifies navigation, responsive layouts, redaction, decision review, PDF generation, awareness exercises, and that requests do not leave the local test origin.

## API Reference

Base path: `/api/v1`

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Service health |
| `GET` | `/rules` | Rule catalog, score caps, and rules version |
| `GET` | `/dashboard` | Verdict totals |
| `GET` | `/investigations` | List and filter investigations |
| `POST` | `/investigations` | Create an investigation from text or a file |
| `GET` | `/investigations/:id` | Retrieve one investigation |
| `POST` | `/investigations/:id/reviews` | Record an analyst review |
| `DELETE` | `/investigations/:id` | Delete a case |
| `GET` | `/investigations/:id/report.pdf` | Export a reviewed-case PDF |

Text upload:

```text
POST /api/v1/investigations
Content-Type: application/json

{
  "rawText": "Suspicious email body"
}
```

File upload:

```text
POST /api/v1/investigations
Content-Type: multipart/form-data

file=@message.eml
```

Pass optional organization configuration in the `X-Analysis-Config` header:

```json
{
  "boundary": "receiver.example",
  "brands": {
    "Example Bank": "examplebank.example"
  }
}
```

## Database

The default SQLite database is [phishguard.sqlite](phishguard.sqlite). The schema is defined in [server/001.sql](server/001.sql) and includes:

- Investigations
- Evidence
- Findings
- Finding/evidence relationships
- Analyst reviews
- Generated report records
- Cascading delete and review integrity constraints

The database stores redacted and metadata-focused records. It does not store the original message binary or a copy of the submitted source file.

## Evidence

The repository includes:

- [Light-theme screenshot](evidence/live-light-1440.png)
- [Dark-theme screenshot](evidence/live-dark-1440.png)
- [Synthetic PDF](evidence/synthetic.pdf)
- [PhishGuard report](evidence/PhishGuard-report.pdf)

Evidence and PDF files should be handled according to local authorization and retention policies.

## Limitations

- Heuristic scores indicate patterns, not confirmed malicious intent.
- Authentication headers cannot be independently verified unless a trusted receiving boundary is configured.
- Displayed names and sender domains can be legitimately reused or forwarded.
- Paste analysis is less complete than full `.eml` MIME analysis.
- Missing authentication or attachment metadata reduces confidence.
- Local API protections are not intended to replace network authentication or access controls.
- No sandbox execution, URL crawling, threat-intelligence lookup, or SIEM integration is performed.

## Responsible Use

Only analyze messages you are authorized to review. Do not share real employee data or sensitive message content outside approved environments. Follow organizational incident-response, evidence-retention, privacy, and disclosure procedures.

## License

No license file is currently included in the repository. Add an appropriate license before distributing or publishing the project.
