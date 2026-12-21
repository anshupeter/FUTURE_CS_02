# Evaluation record

No authorized real samples or permission records were supplied for this run. The listed study repositories were not contacted. No precision, recall or real-world performance estimate is available.

The screenshot and PDF demonstrate one synthetic observation set in ui.spec.ts. A displayed example.com destination points to example.org over HTTP, the reply domain differs, and the text requests an OTP under time pressure. The recorded SPF failure is untrusted and earns zero points. The engine counted 15 identity, 35 language after capping 40, and 25 URL points for 75 out of 100. The test supplies a synthetic Phishing review to exercise export. It is not independent ground truth or a MIME parsing result.

## Real sample intake

Keep originals and provenance outside the public tree. Record case ID, permitted source citation, collection date, redistribution terms, original SHA-256, header availability, expected label and rationale before scoring. Include benign controls and aim for at least ten diverse permitted public samples if available. Do not fetch email links or acquire payloads. Match each private record to its case ID and compare the frozen expected label to the provisional result and separate review. Document disagreements, incomplete records and exclusions. Report a confusion matrix with Suspicious and Review required disclosed separately. Define the binary mapping and denominator before reporting any precision or recall. Publish only manually checked, authorized observations.

## Synthetic control · SYN-002

The benign fixture in server/api.test.ts contains meeting notes with no URLs or files. With an explicitly configured synthetic receiver, recorded SPF, DKIM and DMARC passes produced 0/100 and Safe. Without that trust setting the same message produced 0/100 and Review required. The API test checks both outcomes and confirms no analyst verdict was recorded. Neither observation is a real-world sample.
