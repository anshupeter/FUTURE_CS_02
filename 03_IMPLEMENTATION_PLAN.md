# Implementation plan
1. Scaffold workspaces and shared types. Add strict TypeScript, lint and test scripts. Install server dependencies: express mailparser tldts zod multer better-sqlite3 pdfkit helmet express-rate-limit; add matching types and tsx. Client: react-router-dom recharts lucide-react; configure Tailwind using its installed version documentation.
2. Build migrations and repository; use transactions and parameterized queries.
3. Implement bounded parser, URL normalization and metadata extraction; test malformed MIME and absent headers.
4. Implement rule catalog, evidence, scoring and completeness flags. Unit-test each rule and score boundaries.
5. Build API and dashboard; add review and history; use inert text for all email content.
6. Add awareness pages and PDF export; sanitize all exported content.
7. Independently analyze public samples, record provenance, compare analyst labels with rules, document errors and limitations.
8. Run tests, capture real screenshots, publish sanitized report and repository.

Before frontend coding, inventory design plugins, compare layouts and refine DESIGN_SYSTEM.md. Implement shared components and responsive workbench per 07_DESIGN.md. Complete VISUAL_QA.md before submission.
