# LinkedIn Showcase Draft

> Draft only — review, attach your own screenshots/permitted findings, and publish manually.

Built **PhishGuard** (`FUTURE_CS_02`) as part of **Future Interns** Cyber Security Task 2 (2026).

What it does:
- **100% offline, explainable phishing investigation workbench** (React, TypeScript, Express, SQLite) — no ML, no LLM APIs, no external URL lookups, and no live attachment execution.
- **Defensive parsing**: 2 MiB size limit, 100 MIME parts, 200,000 text characters, 500 URLs, and a 5-second worker deadline using `mailparser` and `parse5`.
- **Transparent scoring (Rules v1.0)**: 18 deterministic rules across 5 capped groups (`auth`, `identity`, `language`, `URL`, `attachment`), totaling 0–100, with explicit evidence gaps so missing critical headers block automatic "Safe" verdicts.
- **Privacy & auditability**: Redacts addresses, query strings, tokens, and secrets before SQLite storage and PDFKit report export; defangs URLs; keeps provisional findings separate from analyst reviews.
- **Accessibility**: Verified keyboard navigation (`Ctrl+K`, `Escape`, `Tab`), WCAG contrast checks, 200% zoom, and responsive Light/Dark themes from 320px to 1920px.

Engineering verification:
- Full TypeScript + Vite build, ESLint, SQLite migrations, 22 unit tests, 4 integration tests (Supertest, Mailparser, Multer 2, bounded worker), and Playwright UI + live-backend QA all pass.
- Note: Current screenshots and PDF demonstrations use **synthetic test fixtures** only. Real-world detection accuracy is intentionally not claimed until evaluated against permitted public samples with documented provenance.

Repository: `FUTURE_CS_02`
@Future Interns #CyberSecurity #PhishingDetection #AppSec #FutureInterns #TypeScript
