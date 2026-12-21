# PhishGuard workbench UI review

Audited 2026-12-21 using the GSD six-pillar rubric against 07_DESIGN and its six companion specifications. This snapshot covers source inspection only. Browser tests and screenshots are tracked separately in 13_MEMORY.md. The scores describe the implementation before follow-up fixes.

| Pillar | Score | Finding |
|---|---|---|
| Copywriting | 3/4 | Clear consent and risk language. Empty rule searches lack feedback. |
| Visuals | 3/4 | The queue, evidence and decision have clear roles. The selected case needs a stronger hierarchy on small screens. |
| Color | 3/4 | Semantic tokens span both themes. Selected states need a visible cue beyond their tint. |
| Typography | 3/4 | Evidence uses monospace and scores use tabular numerals. The intermediate weights add complexity. |
| Spacing | 3/4 | The desktop panels follow the design contract. Narrow tables need a readability check. |
| Experience design | 2/4 | Switching views can discard a draft. Reports can show empty pages while reviewed cases exist. |

**Overall 17/24**

## Three priority fixes

1. Keep the verdict and rationale in case-specific workbench state. At tablet widths, entering a rationale, consulting a header and returning to Review should preserve both fields. Clear a saved draft and prevent it from carrying over to another case.
2. Filter reviewed investigations before database pagination. Verify that a reviewed case appears on the first report page even when 30 newer investigations are pending.
3. Preserve the active review filter and case search when navigating from History to a case and back. Retain the prior page and restore focus to the selected row.

## Evidence

- **Copywriting.** The empty overview and upload errors give a next step in `client/main.tsx` lines 63 and 101. The rules table at lines 165–167 renders no message for zero results.
- **Visuals.** The case navigation and verdict panel at `client/main.tsx` lines 114–117 and 149–155 distinguish the provisional and analyst decisions. At narrow widths the full case ID context, sender and review status compete with navigation. Check a long subject at 320px.
- **Color.** The stylesheet contains 13 accent variable references. Status text and symbols complement color. The pressed button style in `client/style.css` line 25 relies on tint. Add a check or stronger border for selected intake mode and quiz answers.
- **Typography.** `client/style.css` uses six explicit sizes plus the 14px body and weights 400, 500, 550, 600, 650 and 700. Check fallback font rendering and consolidate visually indistinguishable weights.
- **Spacing.** Grid gaps at lines 50 and 70 follow the 8px scale. The mobile fixed-layout rules table gives equal space to IDs and explanations. Verify long explanations at 320px and 200% zoom.
- **Experience design.** Loading, retry, consent and busy states exist. The review component unmounts when switching views at `client/main.tsx` lines 115–117. Its uncontrolled fields at lines 153–154 reset on remount. The queue stores its filters in component state at line 70. `client/resources.tsx` lines 24–25 and 41–42 filter reviewed rows after fetching each page.

## Scope

Reviewed `client/main.tsx`, `client/resources.tsx`, `client/data.ts` and `client/style.css`. No shadcn registry configuration was present. This source audit makes no accessibility certification or browser pass claim.
