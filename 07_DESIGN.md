# Investigation-first UI specification
Supersedes the old navy/cyan dashboard. Build an original enterprise email intelligence workbench, not a clone of WebGuard or CodeSentinel. Discover installed UI/UX plugins before coding; use available design research, component, accessibility and visual review capabilities. Record actual tool use and unavailable capabilities in 13_MEMORY.md. Never claim a plugin was used if it was not.

## Layout
Desktop: compact navigation, investigation queue (240–300px), flexible email/evidence workspace, contextual verdict inspector (280–340px). Collapse inspector below 1200px; below 768px use a single-pane flow with back navigation and tabs. Avoid horizontal page overflow. Provide overview, new investigation, history, rules, awareness, reports and settings. Header, sender, URL and attachment analysis may be deep-linked tabs within the workbench, not duplicate pages.

## Screens
- Overview: real counts, pending review, recent investigations and meaningful distribution; zero-state onboarding, no fabricated charts.
- Workbench: upload/paste, search/filter queue, inert email text, header and authentication assertions, defanged URLs, attachment metadata, rule evidence, grouped score breakdown, review reason and verdict.
- Rules: searchable versioned catalog, weights, group caps, limitations and examples.
- Awareness: plain-language prevention, employee do/don't guidance and local quiz with explanations.
- Reports: reviewed cases, sanitized preview, PDF export and clear exclusions.
- Settings: theme, local trusted boundary and brand configuration, retention controls where supported.

Use restrained color, crisp typography, compact tables, purposeful dividers and progressive disclosure. No neon hacker styling, excessive gradients, glass effects or repeated card grids. Reference Linear, Defender, VirusTotal and Vercel for principles only. Follow DESIGN_SYSTEM, UI_UX_GUIDELINES, COMPONENTS, USER_FLOW, ACCESSIBILITY and VISUAL_QA. Preserve all backend contracts and security restrictions.
