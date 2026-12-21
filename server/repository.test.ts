import { expect, it } from 'vitest'
import { open } from './db.ts'
import { repository } from './repository.ts'
import { analyze } from './rules.ts'

it('persists linked evidence, rolls back invalid links and cascades reviews', () => {
  const db = open(':memory:')
  try {
    const repo = repository(db)
    const analysis = analyze({
      sender: 'example.org', reply: 'example.com', name: '', subject: 'Urgent',
      body: 'Send your OTP', routes: 0, auth: {}, trusted: false,
      missing: ['Unverified authentication'], links: [], files: [],
    }, {})
    expect(() => repo.save({ ...analysis, evidence: [] }, 'txt', 'synthetic')).toThrow('Unowned evidence')
    expect(repo.dashboard().Pending).toBe(0)
    const item = repo.save(analysis, 'txt', 'synthetic')
    expect(item.findings).toHaveLength(3)
    expect(item.findings.every(f => f.evidence.length > 0)).toBe(true)
    expect(repo.list(1, 10, 'Reviewed', '').items).toHaveLength(0)
    db.prepare('INSERT INTO reviews VALUES(?,?,?,?,?)').run(
      'review', item.id, 'Phishing', 'Synthetic code request', new Date().toISOString(),
    )
    expect(repo.list(1, 10, 'Reviewed', '').items[0].latestReview?.verdict).toBe('Phishing')
    expect(repo.dashboard().Phishing).toBe(1)
    db.prepare('DELETE FROM investigations WHERE id=?').run(item.id)
    for (const table of ['reviews', 'findings', 'evidence', 'finding_evidence']) {
      expect(db.prepare('SELECT COUNT(*) FROM ' + table).pluck().get()).toBe(0)
    }
    expect(db.pragma('foreign_key_check')).toEqual([])
  } finally {
    db.close()
  }
})
