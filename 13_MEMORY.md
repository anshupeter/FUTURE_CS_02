# Project decisions and memory
Fixed: non-ML, offline, explainable, local single analyst; React/TypeScript/Express/SQLite; repository FUTURE_CS_02; project PhishGuard. Never silently introduce AI, external network analysis or fabricated results. Record changes with date, reason, affected modules and test results. Current state: specification only; implementation and evaluation pending. Open decisions: trusted receiving domains, brand list, actual samples and final visual branding.

V2 decision: replace generic dashboard with investigation-first workbench; backend unchanged. Plugin names and capabilities are not yet verified. Final tokens and visual QA pending.

2026-12-21 — Root workspaces, strict TS and shared types. Node source limit assertion passed. npm offline cache miss, Vitest unavailable. Git init blocked by .git/config permissions.

2026-12-21 — 001.sql transactional migration and shared contracts. In-memory SQLite user_version and foreign_key_check passed under Node.

2026-12-21 — Bounded worker and MIME parser written, runtime verification pending Mailparser. Cached package extraction enabled Vitest. Fixed encoding, 2 tests passed for size, privacy and URL handling.

2026-12-21 — Rules v1 and score boundaries, 21 Vitest cases passed. Brand lookalike uses one differing character. Empty boundary and brands by default.

2026-12-21 — Repository smoke passed for save, list, latest review and counts via Node SQLite with transaction wrapper bypassed. API suite blocked on Supertest. better-sqlite3 native binary absent.

2026-12-21 — GSD UI phase and review instructions inspected. No .planning roadmap, used installed gsd-ui-researcher directly. A labeled top bar over 272 | fluid | 312 leaves 616px at 1200 versus 552 with vertical rail. Selected A for discoverability and evidence width. Local contrast calculation in DESIGN_SYSTEM. Hosted Canva, Sites and visualization services excluded from offline work. No plugin installation. Playwright launched Chrome.

2026-12-21 — Workbench shell, case filters, review, preferences and responsive tokens written. 21 unit tests passed again. Browser validation pending awareness and report routes.

2026-12-21 — GSD UI auditor recorded static findings in UI-REVIEW.md. Fixed review draft loss and reviewed-only pagination. Chrome Playwright passed synthetic intercepted API flow including quiz, retry, draft retention and PDF export. Inspected Light1440 and Dark320 screenshots. pdftotext confirmed appendix and no test query secret. Vite production bundle passed. Backend integration still blocked.

## Verification record · 2026-12-21

The initial specification-only entry describes the start of the project. The workspace now contains both npm workspaces and source for the complete flow. Git metadata became available during the run. No push, external publication or plugin installation performed.

- Used locally cached npm archives and rebuilt command links without lifecycle scripts. No verified lockfile. npm test passed 22 tests, npm run lint passed, Vite built client/dist and npm run test:ui passed one Playwright scenario in installed Chrome. The browser runner required a loopback-capable local subprocess. Earlier runs exposed an ambiguous quiz selector and a missing react-is peer, both corrected and retested.
- UI review used the installed GSD research and audit roles, manual screenshot inspection, Chrome and Playwright. UI-REVIEW.md is the earlier source audit. Fixed draft retention, report filtering before pagination and history status/page persistence. Search text resets on leaving History. The overview uses real aggregate counts with a Recharts distribution when populated. Settings default to system theme, empty brands and no trusted receiver.
- Browser test used synthetic intercepted responses only. It exercised empty overview, Ctrl+K and Escape, invalid paste and retry, queue filtering, evidence disclosure, inert URL table, draft retention, simulated review, export, quiz, overview chart, file selection and mobile navigation. No external page requests were observed. It checked 320, 390, 768, 1024, 1440 and 1920px in both themes for workbench overflow and panel collapse and captured 12 screenshots. No full keyboard-only, 200% zoom, screen-reader, automated WCAG or live API certification. PDFKit generated a synthetic multipage report. pdftotext showed the expected decision and appendix without the synthetic query value.
- Node SQLite smoke checks used 001.sql and the repository with a temporary in-memory adapter for statement pluck and transactions. Verified finding links, reviewed filtering, review retrieval, report insert and cascades. This did not load better-sqlite3. npm run db:migrate failed on missing native binding. npm run test:integration failed at Supertest import. npm run build failed at TypeScript due to missing Mailparser and Supertest types and resulting callback errors. Multer 2 also unavailable in cache. Parser, MIME limits, runtime API protections and full persistence are pending verification. No external registry access used.
- No permitted real sample set was supplied. Synthetic artifacts are test evidence only. See EVALUATION.md. No empirical accuracy or independent verdict claims.

## Native database follow-up · 2026-12-21

Recovered better-sqlite3 12.11.1 offline. The cached prebuild targeted ABI 115 while Node 24.18.1 uses ABI 137. node-gyp missed the Windows SDK. Built the installed SQLite amalgamation and addon using the package compile definitions, MSVC 14.50, Windows SDK 10.0.26100.0 and cached Node headers and node.lib. SQLite 3.53.2 loaded. The local binary is not committed and can be lost on dependency reinstall.

Ran db:migrate twice successfully. Verified schema version 1, integrity_check ok, and no foreign_key_check violations. Added server/repository.test.ts to the integration script and verified real in-memory transactions, rollback, finding links, reviewed-only filtering and deletion. All 22 unit tests and lint passed. The API suite still fails to load Supertest. TypeScript reports missing Mailparser and Supertest declarations and inferred callback errors. No local Multer 2 package found. No external requests or dependency substitutions made.

## Dependency install and full verification · 2026-12-21

With user approval for npm setup downloads only, ran `npm install --ignore-scripts --no-audit --no-fund` (added 61 packages, generated `package-lock.json`, preserved the local `better_sqlite3.node` addon for Node 24 ABI 137). Analysis remains completely offline.

- `npm run build` (`tsc && vite build client`): passed.
- `npm run lint`: passed.
- `npm test`: 2 files passed (22 tests).
- `npm run test:integration`: 2 files passed (4 tests) — repository transactions/rollback/cascade, Supertest API origin/limit/shape checks, redacted persistence, review history, PDFKit report export, inert archive metadata parsing, and bounded worker limits (>200k text, >500 URLs, >100 MIME parts).
- `npm run db:migrate`: passed.
- `npm run test:ui`: 1 passed (2.8s) in Chrome.
- Live backend QA (`scratch/live-qa.mjs`): ran Express + SQLite (`:memory:`) + Vite dev proxy with a synthetic `.eml` containing long subject/domain/evidence and secret tokens. Verified zero external requests, zero page errors, zero active HTML nodes in findings/URL table, `Ctrl+K` / `Escape` / `Tab` keyboard navigation, no horizontal overflow at 1280px/640px/320px or 200% CSS zoom, redaction of secrets in DOM and exported PDF (`4307` bytes, `%PDF` header).
- Still pending (cannot be fabricated): permitted real public samples, provenance records, independent manual evaluation, final reviewed report based on real samples, and external GitHub/LinkedIn publication.

## Accessibility QA and remaining deliverables · 2026-12-21

- Ran live-backend accessibility and visual QA (`scratch/a11y-qa.mjs`) against real Express + Mailparser + SQLite (`:memory:`) + Vite dev proxy with `reducedMotion: 'reduce'` in Chrome across both Light and Dark themes:
  - Landmarks: `header: 1, nav: 2, main: 1, aside: 2`; `h1Count: 1`; no skipped heading levels.
  - Controls: `0` unlabeled controls, `0` interactive targets smaller than `24x24px`.
  - Contrast: `0` WCAG AA contrast failures across visible text elements in both Light and Dark themes.
  - Live regions: `2`; finding disclosure opens cleanly; all 6 secondary routes (`Overview`, `Rules`, `History`, `Settings`, `Reports`, `Awareness`) show one `h1` and zero horizontal overflow.
  - Saved and visually inspected live-backend screenshots: `evidence/live-light-1440.png` and `evidence/live-dark-1440.png` (clearly labeled `[Synthetic]`).
- Added ready-to-review deliverables: `evaluation_template.csv` (provenance/evaluation intake schema with synthetic example excluded from real metrics), `FINAL_REPORT.md` (verified engineering results + placeholder for real-sample evaluation), and `LINKEDIN_SHOWCASE.md` (draft tagging `@Future Interns`, not published externally).
- Still open (external/manual inputs required): permitted real public samples, provenance documentation, independent manual evaluation, and manual review/publication of the final report, GitHub push, and LinkedIn post.

## Publication preparation · 21 December 2026

Verified the workspace after the missing packages had been installed. An isolated npm ci --offline --ignore-scripts initially failed on yocto-queue. Matched 409 incomplete package-lock entries to existing npm cache archives by name and version and checked SHA-512 against cache integrity before filling resolved and integrity fields. The clean offline retry added 470 packages. No new dependencies. Supplied the already working Node 24 Windows x64 better-sqlite3 binding separately because lifecycle scripts were disabled. An automatic native install on another machine is unverified.

Added the SYN-002 benign control in server/api.test.ts. The same meeting notice scored zero in both configurations. A trusted receiver with recorded passes produced Safe. Removing the configured trust produced Review required. The synthetic review in the other case is not a human ground truth label.

Updated publication copy and added the three-page evidence/PhishGuard-report.pdf. Checked footer clearance and extracted text on all pages. Screenshots, the case export and the control use only synthetic data. The repository URL in the LinkedIn draft comes from local Git configuration. No remote availability check, sample download, Git push or social post took place.
