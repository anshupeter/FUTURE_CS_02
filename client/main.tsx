import { useEffect, useRef, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { createRoot } from 'react-dom/client'
import {
  HashRouter,
  NavLink,
  Link,
  Route,
  Routes,
  useNavigate,
  useParams,
  useLocation,
} from 'react-router-dom'
import {
  ShieldCheck,
  Plus,
  Search,
  Command,
  Settings,
  ArrowLeft,
  FileText,
  Inbox,
  Sun,
  Moon,
  ChevronRight,
  MailOpen,
} from 'lucide-react'
import {
  maxBytes,
  verdicts,
  caps,
  type Investigation,
  type Summary,
  type Rule,
  type Verdict,
} from '../shared.ts'
import { request, config, useData } from './data'
import { Awareness, Reports } from './resources'
import './style.css'

const pages = {
  '/': 'Overview',
  '/cases': 'Workbench',
  '/history': 'History',
  '/rules': 'Rules',
  '/awareness': 'Awareness',
  '/reports': 'Reports',
  '/settings': 'Settings',
  '/new': 'New investigation',
}
const list = Object.entries(pages)
const path = '/investigations'
function App() {
  const navigate = useNavigate(),
    location = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const [search, find] = useState('')
  const [theme, setTheme] = useState(localStorage.theme || 'System')
  const [revision, setRevision] = useState(0)
  const refresh = () => setRevision((r) => r + 1)
  useEffect(() => {
    localStorage.theme = theme
    const system = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      document.documentElement.dataset.theme =
        theme === 'System' ? (system.matches ? 'Dark' : 'Light') : theme
    }
    apply()
    system.addEventListener('change', apply)
    return () => system.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        dialog.current?.showModal()
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    dialog.current?.close()
    find('')
    document.querySelector('main')?.focus()
  }, [location.pathname])
  return (
    <>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault()
          document.querySelector('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <header>
        <Link to="/" className="brand">
          <ShieldCheck />
          PhishGuard
        </Link>
        <nav aria-label="Main">
          {list.slice(0, 6).map(([to, title]) => (
            <NavLink key={to} to={to}>
              {title}
            </NavLink>
          ))}
        </nav>
        <button
          className="icon"
          aria-label="Search navigation (Ctrl K)"
          onClick={() => dialog.current?.showModal()}
        >
          <Command />
        </button>
        <Link className="icon" aria-label="Settings" to="/settings">
          <Settings />
        </Link>
        <Link className="primary" to="/new">
          <Plus />
          <span>New investigation</span>
        </Link>
      </header>
      <dialog ref={dialog} aria-label="Quick navigation">
        <form method="dialog">
          <button className="float-right">Close</button>
          <h2>Go to</h2>
        </form>
        <input
          autoFocus
          aria-label="Search pages"
          placeholder="Search pages"
          value={search}
          onChange={(e) => find(e.target.value)}
        />
        {list
          .filter(([, title]) => title.toLowerCase().includes(search.toLowerCase()))
          .map(([to, title]) => (
            <button
              key={to}
              onClick={() => {
                dialog.current?.close()
                navigate(to)
              }}
            >
              {title}
            </button>
          ))}
      </dialog>
      <main tabIndex={-1} id="content">
        <Routes>
          <Route path="/" element={<Overview revision={revision} />} />
          <Route path="/new" element={<Upload refresh={refresh} />} />
          <Route
            path="/cases/:id?/:tab?"
            element={<Workbench revision={revision} refresh={refresh} />}
          />
          <Route
            path="/history"
            element={
              <section className="page">
                <h1>History</h1>
                <Queue revision={revision} />
              </section>
            }
          />
          <Route path="/settings" element={<Preferences theme={theme} change={setTheme} />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/awareness" element={<Awareness />} />
          <Route path="/reports/:id?" element={<Reports revision={revision} />} />
          <Route path="*" element={<Link to="/">Return to overview</Link>} />
        </Routes>
      </main>
    </>
  )
}
export function State({ error }: { error?: string }) {
  return error ? (
    <p role="alert">
      {error} <button onClick={() => window.location.reload()}>Retry</button>
    </p>
  ) : (
    <p role="status">Loading…</p>
  )
}
export function Status({ value }: { value: string }) {
  return (
    <span className="status" data-value={value}>
      {value === 'Safe' ? '✓' : value === 'Phishing' ? '!' : value === 'Suspicious' ? '△' : '◷'} {value}
    </span>
  )
}
function Overview({ revision }: { revision: number }) {
  const { data, error } = useData<Record<string, number>>('/dashboard', revision)
  if (!data) return <State error={error} />
  const total = Object.values(data).reduce((a, b) => a + b, 0)
  return (
    <section className="page">
      <small>LOCAL WORKSPACE</small>
      <h1>Investigation overview</h1>
      {total === 0 ? (
        <div className="empty">
          <MailOpen />
          <h2>No investigations yet</h2>
          <p>
            Add a permitted email to inspect its sender, links and authentication records on this device.
          </p>
          <Link className="primary" to="/new">
            <Plus />
            New investigation
          </Link>
        </div>
      ) : (
        <>
          <h2>
            {total} investigations · {data.Pending} pending review
          </h2>
          <div className="distribution">
            <ResponsiveContainer width="100%" height={136}>
              <BarChart
                layout="vertical"
                data={Object.entries(data).map(([label, n]) => ({ label: label + ' (' + n + ')', n }))}
              >
                <XAxis hide type="number" domain={[0, total]} />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={124}
                  tick={{ fill: 'var(--muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Bar dataKey="n" fill="var(--accent)" barSize={10} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
            <p>
              {Object.entries(data)
                .map(([label, n]) => label + ' ' + n)
                .join(' ? ')}
            </p>
          </div>
          <h2>Recent investigations</h2>
          <Queue revision={revision} />
        </>
      )}
    </section>
  )
}
function Queue({ revision }: { revision: number }) {
  const { id } = useParams()
  const history = useLocation().pathname === '/history'
  const [q, search] = useState(''),
    [filter, set] = useState(history ? sessionStorage.reviewFilter || '' : ''),
    [page, go] = useState(history ? Number(sessionStorage.historyPage) || 1 : 1)
  useEffect(() => {
    if (history) {
      sessionStorage.reviewFilter = filter
      sessionStorage.historyPage = String(page)
    }
  }, [filter, page, history])
  const { data, error } = useData<{ items: Summary[]; more: boolean }>(
    path + '?' + new URLSearchParams({ q, verdict: filter, page: String(page), limit: '15' }),
    revision,
  )
  return (
    <div className="queue">
      <div className="filters">
        <label>
          <Search />
          <input
            aria-label="Search cases"
            maxLength={180}
            placeholder="Find a case"
            value={q}
            onChange={(e) => {
              search(e.target.value)
              go(1)
            }}
          />
        </label>
        <select
          aria-label="Review status"
          value={filter}
          onChange={(e) => {
            set(e.target.value)
            go(1)
          }}
        >
          <option value="">All reviews</option>
          {['Pending', ...verdicts].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      {!data ? (
        <State error={error} />
      ) : data.items.length ? (
        data.items.map((item) => (
          <Link
            aria-current={id === item.id ? 'true' : undefined}
            className="case"
            key={item.id}
            to={'/cases/' + item.id}
          >
            <strong>{item.subject}</strong>
            <span>{item.sender}</span>
            <small>
              {new Date(item.createdAt).toLocaleDateString()} · {item.score}/100
            </small>
            <Status value={item.latestReview?.verdict || 'Pending'} />
          </Link>
        ))
      ) : (
        <p>
          No cases here.{' '}
          {q || filter ? 'Try another filter.' : <Link to="/new">Start an investigation</Link>}
        </p>
      )}
      {(page > 1 || data?.more) && (
        <div className="row">
          <button disabled={page === 1} onClick={() => go(page - 1)}>
            Previous
          </button>
          {page}
          <button disabled={!data?.more} onClick={() => go(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  )
}
function Upload({ refresh }: { refresh: () => void }) {
  const [mode, set] = useState('File'),
    [file, choose] = useState<File>(),
    [text, edit] = useState(''),
    [busy, wait] = useState(false),
    [error, fail] = useState('')
  const navigate = useNavigate()
  async function submit() {
    fail('')
    wait(true)
    try {
      const data = new FormData()
      if (mode === 'File') {
        if (!file || !/[.](txt|eml)$/i.test(file.name) || !file.size)
          throw Error('Select a nonempty EML or TXT file.')
        data.append('file', file)
      } else if (!text.trim()) throw Error('Paste the email source.')
      if ((mode === 'File' ? file!.size : new Blob([text]).size) > maxBytes)
        throw Error('Source exceeds 2 MiB.')
      const result = await request<Investigation>(path, mode === 'File' ? data : { rawText: text })
      refresh()
      navigate('/cases/' + result.id, { state: { created: true } })
    } catch (e) {
      fail((e as Error).message)
    } finally {
      wait(false)
    }
  }
  return (
    <section className="page narrow">
      <small>LOCAL ANALYSIS</small>
      <h1>New investigation</h1>
      <p>
        Use authorized samples only. Source stays in memory. Redacted excerpts and a digest are saved
        locally. Remove personal details and secrets first.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        <div className="row">
          {['File', 'Paste source'].map((m) => (
            <button
              type="button"
              aria-pressed={mode === m}
              key={m}
              onClick={() => {
                set(m)
                fail('')
              }}
            >
              {m}
            </button>
          ))}
        </div>
        {mode === 'File' ? (
          <label
            className="drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              choose(e.dataTransfer.files[0])
            }}
          >
            <Inbox />
            <strong>{file?.name || 'Drop an EML or TXT here'}</strong>Up to 2 MiB
            <input type="file" accept=".eml,.txt" onChange={(e) => choose(e.target.files?.[0])} />
          </label>
        ) : (
          <label>
            Email source · 2 MiB maximum
            <textarea rows={12} spellCheck={false} value={text} onChange={(e) => edit(e.target.value)} />
          </label>
        )}
        <label>
          <input type="checkbox" required /> I have permission to analyze this message locally.
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? 'Analyzing…' : 'Analyze email'}
          <ChevronRight />
        </button>
      </form>
    </section>
  )
}
function Workbench({ revision, refresh }: { revision: number; refresh: () => void }) {
  const { id, tab = 'findings' } = useParams()
  const location = useLocation()
  const { data: c, error } = useData<Investigation>(id ? path + '/' + id : '', revision)
  return (
    <div className={'desk ' + (id ? 'selected' : '')}>
      <aside>
        <h2>
          <Inbox /> Investigations
        </h2>
        <Queue revision={revision} />
      </aside>
      <section className="document">
        <Link className="back" to="/cases">
          <ArrowLeft /> Queue
        </Link>
        {!id ? (
          <div className="empty">
            <FileText />
            <h1>Select an investigation</h1>
            <Link to="/new">Add email source</Link>
          </div>
        ) : !c ? (
          <State error={error} />
        ) : (
          <>
            <small>
              CASE · {id.slice(0, 8)} / {c.source.toUpperCase()} / RULES {c.rulesVersion}
            </small>
            <h1>{c.subject}</h1>
            <p>
              {c.sender} · {new Date(c.createdAt).toLocaleString()}
            </p>
            <div role="status">
              {location.state?.created ? 'Analysis saved · ' : ''}
              <Status value={c.latestReview?.verdict || 'Pending'} /> · Provisional{' '}
              {c.provisionalVerdict} ({c.score}/100)
            </div>
            <nav className="tabs" aria-label="Case views">
              {['findings', 'headers', 'body', 'URLs', 'attachments', 'review'].map((t) => (
                <Link
                  key={t}
                  aria-current={tab === t ? 'page' : undefined}
                  to={'/cases/' + id + '/' + t}
                >
                  {t}
                </Link>
              ))}
            </nav>
            {tab !== 'review' && <EvidenceView item={c} tab={tab} />}{' '}
          </>
        )}
      </section>
      {c && (
        <aside className={tab === 'review' ? 'fullreview' : 'inspector'}>
          <Review key={c.id} item={c} refresh={refresh} />
        </aside>
      )}
    </div>
  )
}
function EvidenceView({ item, tab }: { item: Investigation; tab: string }) {
  const rows = item.evidence.filter((e) =>
    tab === 'headers'
      ? /Header|assertion/.test(e.provenance)
      : e.field ===
        ({ URLs: 'URL', body: 'Body', attachments: 'Attachment' } as Record<string, string>)[tab],
  )
  return (
    <>
      {!!item.completeness.length && (
        <div className="notice">
          <strong>Evidence gaps</strong>
          <p>{item.completeness.join(' · ')}</p>
        </div>
      )}
      {tab === 'findings' ? (
        <>
          <h2>Rule matches · {item.findings.length}</h2>
          {item.findings.map((f) => (
            <details key={f.id}>
              <summary>
                <code>{f.id}</code> {f.explanation} <b>+{f.weight}</b>
              </summary>
              {f.evidence.map((e, i) => (
                <pre key={i}>
                  {e.field} · {e.excerpt}
                </pre>
              ))}
              <p>{f.mitigation}</p>
            </details>
          ))}
          {!item.findings.length && (
            <p>No rules matched available evidence. Safety cannot be guaranteed.</p>
          )}
        </>
      ) : (
        <>
          {tab === 'headers' && (
            <p>
              Authentication results are recorded assertions. No independent verification was performed.
            </p>
          )}
          {rows.length ? (
            <table>
              <thead>
                <tr>
                  <th>Field</th>
                  <th>Redacted observation</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((e, i) => (
                  <tr key={i}>
                    <th>{e.field}</th>
                    <td>
                      <code>{e.excerpt}</code>
                      <small>{e.provenance}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No observations available for this view.</p>
          )}
        </>
      )}
    </>
  )
}
function Review({ item, refresh }: { item: Investigation; refresh: () => void }) {
  const navigate = useNavigate()
  const [message, set] = useState(''),
    [busy, wait] = useState(false)
  async function save(verdict?: Verdict, reason?: string) {
    if (!verdict && !confirm('Delete this case, all reviews and report records permanently?')) return
    wait(true)
    try {
      await request(
        path + '/' + item.id + (verdict ? '/reviews' : ''),
        verdict ? { verdict, reason } : undefined,
        verdict ? 'POST' : 'DELETE',
      )
      if (!verdict) navigate('/cases')
      refresh()
    } catch (e) {
      set((e as Error).message)
    } finally {
      wait(false)
    }
  }
  return (
    <section className="review">
      <small>PROVISIONAL RISK</small>
      <h2>
        {item.score} / 100 <Status value={item.provisionalVerdict} />
      </h2>
      {Object.entries(caps).map(([group, cap]) => {
        const raw = item.findings.filter((f) => f.group === group).reduce((sum, f) => sum + f.weight, 0)
        return (
          <div className="points" key={group}>
            <span>{group}</span>
            <meter aria-label={group} max={cap} value={Math.min(raw, cap)} />
            <span>
              {raw} → {Math.min(raw, cap)}/{cap}
            </span>
          </div>
        )
      })}
      <p>Raw → counted / cap. Safe means low observed risk.</p>
      <h2>Analyst verdict</h2>
      <div role="status">
        {item.latestReview ? (
          <>
            <Status value={item.latestReview.verdict} /> · Review saved<p>{item.latestReview.reason}</p>
            <Link to={'/reports/' + item.id}>Preview report →</Link>
          </>
        ) : (
          'Awaiting review'
        )}
      </div>
      {!!item.completeness.length && <p>Review gaps · {item.completeness.join(', ')}</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          void save(data.get('verdict') as Verdict, String(data.get('reason')))
        }}
      >
        <label>
          Decision
          <select required name="verdict" defaultValue="">
            <option value="" disabled>
              Choose verdict
            </option>
            {verdicts.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Rationale
          <textarea
            name="reason"
            required
            maxLength={1000}
            placeholder="Explain the evidence without personal details"
          />
        </label>
        {message && <p role="alert">{message}</p>}
        <button className="primary" disabled={busy}>
          Save review
        </button>
      </form>
      {item.reviews.length > 1 && (
        <details>
          <summary>Review history</summary>
          {item.reviews.map((r) => (
            <p key={r.createdAt}>
              {r.createdAt} · {r.verdict} · {r.reason}
            </p>
          ))}
        </details>
      )}
      <button className="danger" disabled={busy} onClick={() => save()}>
        Delete case
      </button>
    </section>
  )
}
function Rules() {
  const { data, error } = useData<{ rules: Rule[]; version: string }>('/rules')
  const [q, set] = useState('')
  if (!data) return <State error={error} />
  return (
    <section className="page">
      <h1>Detection rules · v{data.version}</h1>
      <p>
        0–29 low observed risk with complete evidence · 30–59 suspicious · 60–100 phishing. Each rule
        scores once. Forwarding, vendors and Unicode can produce benign matches.
      </p>
      <input
        aria-label="Search rules"
        placeholder="Search rules"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Trigger and example</th>
            <th>Group / cap</th>
            <th>Points</th>
          </tr>
        </thead>
        <tbody>
          {data.rules
            .filter((r) => Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()))
            .map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>
                  {r.explanation}
                  <small>{r.example}</small>
                </td>
                <td>
                  {r.group} / {caps[r.group]}
                </td>
                <td>{r.weight}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </section>
  )
}
function Preferences({ theme, change }: { theme: string; change: (s: string) => void }) {
  const [message, set] = useState('')
  return (
    <section className="page narrow">
      <h1>Settings</h1>
      <h2>
        <Sun />
        <Moon /> Appearance
      </h2>
      <select aria-label="Theme" value={theme} onChange={(e) => change(e.target.value)}>
        {['System', 'Light', 'Dark'].map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      <h2>Analysis defaults</h2>
      <p>
        Only configure a receiver if your intake guarantees its header is authentic. Imported assertions
        can be forged. Changes apply to new cases in this browser.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const boundary = String(data.get('boundary')).trim().toLowerCase()
          const pairs = String(data.get('brands'))
            .split(/\r?\n/)
            .filter(Boolean)
            .map((line) => line.trim().split('='))
          const valid = (s: string) => s.length <= 253 && /^(?:[a-z0-9-]{1,63}\.)+[a-z]{2,63}$/i.test(s)
          if (
            (boundary && !valid(boundary)) ||
            pairs.length > 50 ||
            pairs.some((p) => p.length !== 2 || !valid(p[1]) || !/^[a-z0-9]{1,40}$/i.test(p[0]))
          ) {
            set('Check domains and brand entries.')
            return
          }
          localStorage.config = JSON.stringify({ boundary, brands: Object.fromEntries(pairs) })
          set('Settings saved')
        }}
      >
        <label>
          Trusted receiver domain
          <input name="boundary" placeholder="None" defaultValue={config().boundary} />
        </label>
        <label>
          Brands · one Name=example.com per line
          <textarea
            name="brands"
            defaultValue={Object.entries(config().brands)
              .map((p) => p.join('='))
              .join('\n')}
          />
        </label>
        <button className="primary">Save settings</button>
        <p role="status">{message}</p>
      </form>
      <p>Cases remain on disk until you delete them from the review panel.</p>
    </section>
  )
}
createRoot(document.getElementById('root')!).render(
  <HashRouter>
    <App />
  </HashRouter>,
)
