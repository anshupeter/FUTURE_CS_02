# PhishGuard · Synthetic demonstration release

**Future Interns Cyber Security Task 2 · FUTURE_CS_02**

Explore a suspicious payment request and a benign meeting notice in this local email investigation workbench. The demonstration shows how a message with zero points can still require human review when its authentication evidence is untrusted.

- Inspect sender and reply domains, recorded authentication claims, inert text, defanged destinations and attachment metadata.
- Trace each finding through 18 deterministic rules and five scoring caps.
- Record the analyst decision separately and export a redacted PDF after review.

Start with the [three-page project report](evidence/PhishGuard-report.pdf), [reviewed synthetic case](evidence/synthetic.pdf) and [local setup instructions](README.md).

The Windows Node 24 checks cover a native SQLite migration, lint, a production build, 22 unit tests, 5 integration tests and a Playwright workflow. The demonstrated messages are synthetic. Real-world detection accuracy has not been measured.
