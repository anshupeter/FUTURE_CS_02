# LinkedIn post

I built PhishGuard for @Future Interns Cyber Security Task 2 to answer a question I wanted an investigation tool to explain clearly. When does a score of zero still need a human review?

I tested the same synthetic meeting notice twice. Both runs scored 0/100. With a trusted receiving gateway configured, the provisional verdict was Safe. Without that trust, the workbench flagged the message for review.

A second example showed how the evidence adds up. A payment email requested a one-time code and displayed a different domain from its destination. Six rules matched, giving it a provisional score of 75/100.

PhishGuard runs locally with React, TypeScript, Express and SQLite. Analysts can inspect each finding, record their own verdict and export a reviewed PDF. The tool never follows email links or executes attachments.

The build, 22 unit tests, 5 integration tests and browser workflow passed. These examples use synthetic messages. Real-world detection accuracy remains unmeasured.

https://github.com/anshupeter/FUTURE_CS_02

#FutureInterns #CyberSecurity #PhishingAwareness #TypeScript
