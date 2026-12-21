import { randomUUID as uuid } from 'node:crypto'
import type Database from 'better-sqlite3'
import type { Analysis, Investigation, Summary, Review, Evidence } from '../shared.ts'
import { rules } from './rules.ts'

export function repository(db: Database.Database) {
  const summary = `SELECT i.id, i.created_at createdAt, subject_redacted subject,sender_redacted sender,score,
 provisional_verdict provisionalVerdict,source_label source,completeness,rules_version rulesVersion,
 r.verdict,r.reason,r.created_at reviewed FROM investigations i LEFT JOIN reviews r ON r.rowid=
 (SELECT rowid FROM reviews WHERE investigation_id=i.id ORDER BY rowid DESC LIMIT 1)`
  type Row = Omit<Summary, 'latestReview'> &
    Review & { reviewed: string; source: string; completeness: string; rulesVersion: string }
  function unpack({ verdict, reason, reviewed, completeness, ...row }: Row) {
    return {
      ...row,
      completeness: JSON.parse(completeness),
      latestReview: verdict ? { verdict, reason, createdAt: reviewed } : null,
    }
  }
  function get(id: string): Investigation | undefined {
    const row = db.prepare(summary + ' WHERE i.id=?').get(id) as Row | undefined
    if (!row) return
    const evidence = db
      .prepare(
        'SELECT id,field,excerpt_redacted excerpt,provenance FROM evidence WHERE investigation_id=?',
      )
      .all(id) as (Evidence & { id: string })[]
    const map = new Map(evidence.map((e) => [e.id, e]))
    const findings = (
      db
        .prepare('SELECT id,rule_id,weight,explanation FROM findings WHERE investigation_id=?')
        .all(id) as { id: string; rule_id: string; weight: number; explanation: string }[]
    ).map((f) => ({
      ...rules.find((rule) => rule.id === f.rule_id)!,
      weight: f.weight,
      explanation: f.explanation,
      evidence: (
        db
          .prepare('SELECT evidence_id FROM finding_evidence WHERE finding_id=?')
          .pluck()
          .all(f.id) as string[]
      ).map((k) => map.get(k)!),
    }))
    const reviews = db
      .prepare(
        'SELECT verdict,reason,created_at createdAt FROM reviews WHERE investigation_id=? ORDER BY rowid DESC',
      )
      .all(id) as Review[]
    return { ...unpack(row), evidence, findings, reviews }
  }
  const save = db.transaction((a: Analysis, source: string, digest: string) => {
    const id = uuid()
    db.prepare('INSERT INTO investigations VALUES(?,?,?,?,?,?,?,?,?,?)').run(
      id,
      new Date().toISOString(),
      source,
      digest,
      a.subject,
      a.sender,
      a.score,
      a.provisionalVerdict,
      JSON.stringify(a.completeness),
      a.rulesVersion,
    )
    const ids = new Map<Evidence, string>()
    const insert = db.prepare('INSERT INTO evidence VALUES(?,?,?,?,?)')
    for (const e of a.evidence) {
      const k = uuid()
      ids.set(e, k)
      insert.run(k, id, e.field, e.excerpt, e.provenance)
    }
    for (const f of a.findings) {
      const k = uuid()
      db.prepare('INSERT INTO findings VALUES(?,?,?,?,?)').run(k, id, f.id, f.weight, f.explanation)
      const bind = db.prepare('INSERT INTO finding_evidence VALUES(?,?)')
      for (const e of f.evidence) {
        if (!ids.has(e)) throw Error('Unowned evidence')
        bind.run(k, ids.get(e))
      }
    }
    return get(id)!
  })
  function list(page: number, limit: number, verdict: string, q: string) {
    const rows = db
      .prepare(
        summary +
          ` WHERE (?='' OR (?='Reviewed' AND r.verdict IS NOT NULL) OR COALESCE(r.verdict,'Pending')=?)
   AND instr(lower(subject_redacted||' '||sender_redacted||' '||i.id),lower(?))>0
   ORDER BY i.created_at DESC,i.rowid DESC LIMIT ? OFFSET ?`,
      )
      .all(verdict, verdict, verdict, q, limit + 1, (page - 1) * limit) as Row[]
    return { items: rows.slice(0, limit).map(unpack), more: rows.length > limit }
  }
  function dashboard() {
    const counts = { Pending: 0, Safe: 0, Suspicious: 0, Phishing: 0 }
    for (const r of db
      .prepare(
        "SELECT COALESCE(verdict,'Pending') label,count(*) n FROM (" + summary + ') GROUP BY label',
      )
      .all() as { label: keyof typeof counts; n: number }[])
      counts[r.label] = r.n
    return counts
  }
  return { get, save, list, dashboard }
}
