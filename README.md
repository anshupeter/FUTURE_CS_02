# PhishGuard · FUTURE_CS_02

PhishGuard is a local email investigation workbench for Future Interns Cyber Security Task 2 (2026). Inspect a message, see which of 18 rules matched, and record an analyst decision with supporting evidence. The application keeps the provisional score and the analyst verdict separate.

[Project report (PDF)](evidence/PhishGuard-report.pdf) · [Report text](FINAL_REPORT.md) · [Synthetic case export](evidence/synthetic.pdf) · [Employee checklist](11_AWARENESS.md)

![PhishGuard showing six findings for a synthetic email in a three-panel investigation workspace](evidence/live-light-1440.png)

[Dark workspace](evidence/live-dark-1440.png) · [Mobile view](evidence/Dark390.png) · [Versioned rules](04_RULES.md)

## What the demonstration shows

A synthetic message asks for a one-time code and displays a different domain from its destination. Six findings contribute 75 points after group caps. The recorded SPF failure contributes zero because its source is unverified. In a separate benign control, removing trust in the receiver leaves the score at zero but changes the classification from Safe to Review required.

All published examples are synthetic. No real-world accuracy, precision or recall has been measured. See the [evaluation record](EVALUATION.md).

## Local setup

Use Node.js 24, npm, and a compatible native build of better-sqlite3. Browser tests also require Chrome. Run these commands from the repository root using an approved package source or a prepared cache.

```sh
npm ci
npm run db:migrate
npm run dev
```

Open http://127.0.0.1:5173. Vite proxies /api to Express on 127.0.0.1 port 3001. Keep both services on loopback. There is no login or hosted service. The database is phishguard.sqlite in the project root.

Installation may require matching Node headers and a C++ toolchain if a native binary is unavailable. The lockfile was tested in a fresh directory with npm ci --offline --ignore-scripts and a separately supplied Windows x64 Node 24 native binding. The repository excludes installed dependencies and native binaries. Email analysis needs no external services.

## Investigate a message

1. Under Settings, optionally configure brand domains and a trusted receiver. Only trust a receiving gateway that strips forged assertions and supplies its own result. A matching header alone cannot establish authenticity.
2. Upload a permitted EML or TXT file, or paste email source. Remove private details first. Analysis runs in a worker with a 2 MiB input limit, a conservative 100-part limit, 200,000 extracted text characters, 500 URLs and a five-second deadline. The parser reads attachment metadata without executing files or unpacking archives.
3. Expand findings and check evidence gaps. Each rule scores once. Group caps limit the total to 100. Below 30 means low observed risk only with adequate evidence. Scores of 30–59 are suspicious and 60+ indicate provisional phishing. Use Ctrl/Cmd+K to navigate.
4. Save a review with a reason and preview the PDF. Redaction may miss names or contextual secrets. Check every export before sharing. Deleting a case removes its dependent database records. Separate exports and backups remain.

## Verification

```sh
npm run lint
npm test
npm run test:integration
npm run build
npm run test:ui
```

The release checks passed on Windows with Node 24.18.1. They cover 22 unit tests, 5 integration tests, and one Playwright workflow across six widths in both themes. Integration tests run the real API, parser worker and in-memory SQLite. Playwright uses intercepted synthetic responses and refreshes the screenshots and sample PDF in evidence/. The live-light and live-dark screenshots came from a separate local backend run.

## Project structure

- **client/** contains the React, Vite, TypeScript and Tailwind workspace.
- **server/** contains Express, Mailparser, the rules, SQLite migration, PDFKit export and tests.
- **shared.ts** defines contracts, caps and version information.
- **evidence/** contains sanitized synthetic demonstrations. Keep original samples, private provenance and exports outside the public tree.

The rules rely on a limited English phrase list, configured brands and a local shortener list. Forwarding and payment vendors may trigger benign matches. The application performs no DNS lookups, reputation requests, independent authentication verification or model inference.
