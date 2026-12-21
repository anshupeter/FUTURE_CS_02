import PDFDocument from 'pdfkit'
import type { Investigation } from '../shared.ts'
export function report(c: Investigation) {
  return new Promise<Buffer>((resolve, reject) => {
    const review = c.latestReview
    if (!review) throw Error('Review required')
    const doc = new PDFDocument({
      size: 'A4',
      margin: 48,
      info: { Author: 'Local analyst', Title: 'Phishing Detection & Awareness Report' },
    })
    const chunks: Buffer[] = []
    doc
      .on('data', (b) => chunks.push(b))
      .on('end', () => resolve(Buffer.concat(chunks)))
      .on('error', reject)
    function line(text: string, size = 10) {
      doc
        .font(size > 10 ? 'Helvetica-Bold' : 'Helvetica')
        .fontSize(size)
        .fillColor(size > 10 ? '#3458b8' : '#18212f')
        .text(text.replaceAll(String.fromCharCode(8594), 'to').replace(/[^\x20-\x7e]/g, '?'), {
          lineGap: 3,
        })
        .moveDown(0.55)
    }
    line('Phishing Detection & Awareness Report', 20)
    line(
      'Future Interns Task 2 / Local analyst / ' +
        new Date().toISOString().slice(0, 10) +
        ' / v' +
        c.rulesVersion,
    )
    line(
      'One analyst-supplied case for local training. Permission must be checked before sharing. No client engagement.',
    )
    line(c.id + ' / ' + c.source + ' / imported ' + c.createdAt)
    line('Original collection date and source URL not recorded by the importer.')
    line(c.subject, 14)
    line('Sender domain: ' + c.sender)
    line(
      'Provisional ' +
        c.provisionalVerdict +
        ' (' +
        c.score +
        '/100) / ' +
        c.findings.length +
        ' matches',
    )
    line('Analyst: ' + review.verdict + ' / ' + review.createdAt, 12)
    line(review.reason)
    line(
      'Offline MIME inspection, capped heuristic groups. 0-29 low observed risk, 30-59 suspicious, 60+ phishing. Missing critical evidence prevents automatic Safe.',
    )
    line(
      'Recorded authentication claims are unverified independently. Forwarding and vendors can cause mismatches. No link visits or file execution. No population estimates from this case.',
    )
    line('Evidence gaps: ' + (c.completeness.join(', ') || 'None flagged'))
    for (const f of c.findings) {
      line(f.id + '   +' + f.weight + '   ' + f.explanation, 12)
      line(f.mitigation)
    }
    line('Employee checklist', 14)
    line(
      'Pause. Verify requests by a known phone number. Use saved bookmarks. Never send passwords or OTPs, enable macros or open unexpected files. Report through approved channels without forwarding.',
    )
    line(
      'After clicking, notify IT immediately. Change exposed credentials on a trusted device and revoke sessions with IT. If a file ran, follow isolation instructions.',
    )
    line('References: PhishGuard rule catalog v' + c.rulesVersion + ' and employee awareness guide.')
    doc.addPage()
    line('Appendix / Redacted observations', 16)
    for (const e of c.evidence) line(e.field + ' / ' + e.provenance + ' / ' + e.excerpt)
    doc.end()
  })
}
