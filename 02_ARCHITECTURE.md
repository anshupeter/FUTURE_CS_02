# Architecture
React/Vite/TypeScript + Tailwind + Recharts + Lucide; Express/TypeScript; SQLite via better-sqlite3; Mailparser; tldts; Zod; Multer; PDFKit; Helmet; Vitest/Supertest/Playwright.
```mermaid
flowchart TD
 A[Local dashboard] --> B[Express API]
 B --> C[Bounded email parser]
 C --> D[Offline analyzers]
 D --> E[Versioned rules and scoring]
 E --> F[SQLite evidence and review]
 F --> G[PDF export]
```
Use pure analyzers returning typed observations; scoring is separate from parsing and persistence. Never render raw HTML. Bind server to 127.0.0.1; restrict origins and host. Keep raw input transient; store redacted excerpts and SHA-256 digest. No outbound network from analyzers.
