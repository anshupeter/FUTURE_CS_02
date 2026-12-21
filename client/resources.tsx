import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { base, useData } from './data'
import type { Investigation, Summary } from '../shared.ts'
import { State, Status } from './main'

export function Awareness() {
  const [answer, set] = useState('')
  return (
    <article className="page narrow">
      <small>EMPLOYEE FIELD GUIDE</small>
      <h1>Pause before you reply</h1>
      <p>
        A familiar logo, HTTPS padlock or passing authentication can still appear in a fraudulent
        message.
      </p>
      <h2>Do</h2>
      <ul className="list-disc pl-5">
        <li>Pause when someone sets an urgent deadline. Call a number already in your directory.</li>
        <li>Open the official site from a saved bookmark. Use your approved reporting channel.</li>
      </ul>
      <h2>Don’t</h2>
      <ul className="list-disc pl-5">
        <li>
          Never share passwords or one-time codes. Avoid unexpected files and never enable macros on
          request.
        </li>
        <li>Don’t forward a suspicious message to colleagues or use its links to verify the sender.</li>
      </ul>
      <h2>Already acted?</h2>
      <p>
        Report clicks immediately. If you shared credentials, change them from a trusted device and ask
        IT to revoke sessions. If you ran a file, contact IT and follow their isolation instructions.
      </p>
      <h2>Quick check</h2>
      <p>A supplier emails new bank details before a payment deadline. What do you do first?</p>
      <div className="row">
        {['Reply to confirm', 'Call a known contact', 'Use the link'].map((a) => (
          <button key={a} aria-pressed={answer === a} onClick={() => set(a)}>
            {a}
          </button>
        ))}
      </div>
      <p role="status">
        {answer &&
          (answer === 'Call a known contact'
            ? 'Correct. A separate trusted channel helps confirm the change.'
            : 'Try again. The sender may control both the reply address and link.')}
      </p>
    </article>
  )
}
export function Reports({ revision }: { revision: number }) {
  const { id } = useParams()
  const [page, set] = useState(1),
    [message, status] = useState('')
  const { data, error } = useData<{ items: Summary[]; more: boolean }>(
    '/investigations?verdict=Reviewed&limit=30&page=' + page,
    revision,
  )
  const detail = useData<Investigation>(id ? '/investigations/' + id : '', revision)
  const c = detail.data
  async function download() {
    status('Preparing PDF…')
    try {
      const res = await fetch(base + '/investigations/' + id + '/report.pdf')
      if (!res.ok || !res.headers.get('Content-Type')?.includes('application/pdf')) throw Error()
      const anchor = document.createElement('a')
      anchor.href = URL.createObjectURL(await res.blob())
      anchor.download = 'phishguard-' + id + '.pdf'
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(anchor.href), 30000)
      status('Download started')
    } catch {
      status('Export failed. Check the review and retry.')
    }
  }
  return (
    <section className="page">
      <small>REVIEWED INVESTIGATIONS</small>
      <h1>Reports</h1>
      {!id ? (
        !data ? (
          <State error={error} />
        ) : (
          <>
            {data.items
              .filter((r) => r.latestReview)
              .map((r) => (
                <Link className="case" key={r.id} to={'/reports/' + r.id}>
                  <strong>{r.subject}</strong>
                  <span>{r.sender}</span>
                  <Status value={r.latestReview!.verdict} />
                  Preview →
                </Link>
              ))}
            {!data.items.some((r) => r.latestReview) && (
              <p>
                No reviewed cases on this page. <Link to="/cases">Open workbench</Link>
              </p>
            )}
            <div className="row">
              {page > 1 && <button onClick={() => set(page - 1)}>Previous</button>}
              {data.more && <button onClick={() => set(page + 1)}>Next</button>}
            </div>
          </>
        )
      ) : !c ? (
        <State error={detail.error} />
      ) : !c.latestReview ? (
        <Link to={'/cases/' + id}>Review required</Link>
      ) : (
        <>
          <Link to="/reports">All reports</Link>
          <h2>{c.subject}</h2>
          <p>
            {c.sender} · {c.score}/100 · Provisional {c.provisionalVerdict}
          </p>
          <Status value={c.latestReview.verdict} />
          <p>{c.latestReview.reason}</p>
          <p>{c.completeness.join(' · ')}</p>
          {c.findings.map((f) => (
            <p key={f.id}>
              {f.id} · {f.explanation} — {f.mitigation}
            </p>
          ))}
          <details>
            <summary>Preview redacted evidence</summary>
            {c.evidence.map((e, i) => (
              <pre key={i}>
                {e.field} · {e.excerpt}
              </pre>
            ))}
          </details>
          <p>
            Check excerpts and notes for private details before sharing. Source files, attachment bytes
            and full destinations are excluded.
          </p>
          <button className="primary" onClick={download}>
            Export PDF
          </button>
          <p role="status">{message}</p>
        </>
      )}
    </section>
  )
}
