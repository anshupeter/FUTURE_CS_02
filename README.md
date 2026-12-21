# PhishGuard · FUTURE_CS_02

Future Interns Cyber Security Task 2 (2026). A local, single-analyst email investigation workbench. It records explainable provisional findings separately from analyst reviews.

**Verification status** — Dependency installation, `package-lock.json`, full TypeScript and Vite build, lint, 22 unit tests, 4 integration tests (SQLite migration, repository, Mailparser, Multer 2, bounded worker, and Supertest API), and both synthetic and live-backend Playwright workflows passed here. See [verification notes](13_MEMORY.md). No real sample evaluation, LinkedIn publication, or deployment is claimed.

![Synthetic case in the three-panel workspace](evidence/Light1440.png)

[Dark workspace](evidence/Dark1440.png) · [Mobile view](evidence/Dark390.png) · [Synthetic PDF](evidence/synthetic.pdf) · [Employee checklist](11_AWARENESS.md)

## Local setup

Use a clean checkout with Node.js 24 LTS, npm and Chrome for browser tests. Dependencies include a native better-sqlite3 module. Use an approved package source or a prepared offline cache with a compatible native binary. Some environments need a C++ toolchain and matching Node headers. This machine used a local MSVC build of better-sqlite3 for Node 24 (ABI 137). The binary is under ignored node_modules and must be rebuilt or restored after a clean install. This checkout has no verified lockfile. Do not treat a partial node_modules folder as an installation.

```sh
npm install
npm run db:migrate
npm run dev
```

Open http://127.0.0.1:5173 in your browser. Run scripts from the repository root. Vite proxies /api to Express on 127.0.0.1 port 3001. Keep both loopback-only. There is no login or remote deployment mode. The local SQLite file is phishguard.sqlite. Protect the working directory and exported PDFs.

## Workflow

1. In Settings, choose the theme and optionally enter a trusted receiver and brand mappings. These defaults stay in the local browser. With no receiver configured, authentication assertions cannot contribute points. Only select a receiver for sources whose upstream gateway strips forged assertions and supplies a single trusted result. A matching header alone cannot establish authenticity.
2. Add a permitted EML, TXT or pasted message. Remove private details first. Files are held in memory. The worker applies a five-second deadline, 2 MiB source, 100 MIME parts, 200,000 text characters and 500 URL limits. The conservative boundary count can reject near-limit messages. Attachment contents are never opened or retained. URLs are inspected locally without DNS, redirects or HTTP requests.
3. Inspect the evidence gaps and expand each finding. Use Ctrl/Cmd+K for page navigation. Rule set 1.0 scores each rule once, applies five group caps and limits the total to 100. Below 30 means low observed risk only with adequate evidence. Scores of 30–59 are suspicious and 60+ indicate provisional phishing. Missing critical evidence blocks automatic Safe. [Rule details](04_RULES.md).
4. Save a verdict and reason. The report uses the latest review. Previous reviews remain in the case. Preview all evidence before sharing. Automatic redaction can miss names or contextual secrets and remove useful details. The PDF uses ASCII substitutions for unsupported characters. Delete a case from its review panel to remove dependent records. Previously saved PDFs and backups remain separate.

## Checks

```sh
npm run lint
npm test
npm run test:integration
npm run build
npm run test:ui
```

Browser tests use the client production build, intercept only test requests, generate findings with the actual rules, and export a PDFKit document. They refresh synthetic screenshots and PDF in evidence/. Run them only with synthetic data. The integration suite uses an in-memory database, the real API and parser worker. No live attachments are needed.

## Evaluation boundaries

The English phrase list, exact display-name tokens, one-character brand substitutions and shortener list have limited coverage. Forwarding and payment vendors can cause false positives. No machine learning, external reputation lookup or independent authentication verification is performed. The tests demonstrate software behavior only. Follow [the dataset policy](14_DATASET_EVIDENCE.md) and [evaluation record](EVALUATION.md) before drawing any performance conclusions.
