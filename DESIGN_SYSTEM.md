# Design system — initial direction
Use installed design plugins to refine these provisional tokens; document final choices and contrast checks before implementation. Do not copy reference products.
- Light: canvas #F7F8FA, surface #FFFFFF, text #18212F, secondary #526071, border #D9DEE6, accent #3458B8.
- Dark: canvas #111318, surface #191D24, text #F0F2F5, secondary #A9B4C4, border #353D49, accent #A6B9FF.
- Semantic statuses: safe, suspicious, phishing, unknown; use text and icons as well as color. Validate foreground/background pairs in both themes.
- Typography: system sans or locally bundled licensed font; 14px body, 12px metadata, 18–24px page titles; monospace for evidence and identifiers.
- Spacing: 4/8/12/16/24/32px; radii 4/8/12px; minimal shadows; 36–44px controls, larger touch targets.
- Use CSS variables for semantic tokens and Tailwind mappings. Persist theme locally, honor system preference. No remote font or image requests in offline mode.
- Motion: 120–200ms for meaningful transitions; respect reduced motion. Use skeletons only during actual loading.

## Workbench contract · 2026-12-21
Choose a 56px labeled top bar over a vertical icon rail. Use a 272px queue, fluid document and 312px review column. At widths under 1200px the review moves into a dedicated case tab. Under 768px the queue and case use separate views. Keep evidence left aligned and wrap unbroken strings. Prioritize sender, decision status and matched evidence over ornamental charts.
Use a cooler #F5F6FA light canvas. Keep provisional surface, text, secondary, accent and dark canvas. Reserve subtle borders for dividers. Interactive edges use #778499 and #79869B. Use Safe #11684F/#78DFBB, Suspicious #904600/#FFC079, Phishing #AC273E/#FF98A7 and secondary for unknown. Focus uses the accent. Use white on solid light-mode accent and dark canvas on dark-mode accent.
Computed minimum contrast across matching surfaces and canvases in light/dark pairs is 14.99/15.07 for text, 5.95/8.06 for secondary, 6.01/8.86 for accent, 3.51/4.58 for controls, and 6.24/8.29 across status labels. Recheck selected and hover states in browser.
