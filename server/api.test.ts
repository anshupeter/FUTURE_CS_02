import { it, expect, afterAll } from 'vitest'
import request from 'supertest'
import { open } from './db.ts'
import { app } from './api.ts'
const db = open(':memory:')
afterAll(() => db.close())
const client = request(app(db))
const headers = { Host: '127.0.0.1:3001', Origin: 'http://127.0.0.1:5173' }
const path = '/api/v1/investigations'
const sample =
  "From: Example <person@example.com>\r\nSubject: Urgent ' OR 1=1\r\nAuthentication-Results: mx.example.org; spf=fail; dkim=pass; dmarc=pass\r\nContent-Type: text/html\r\n\r\n<script>alert(1)</script><img src='https://example.org/pixel'><a href='http://example.org/?secret=private'>https://example.com</a> Send your OTP"
it('enforces input limits, origin and shape', async () => {
  await client
    .post(path)
    .set({ ...headers, Origin: 'https://example.org' })
    .expect(403)
  await client
    .get(path + '/bad')
    .set(headers)
    .expect(400)
  await client
    .get(path + '?limit=101')
    .set(headers)
    .expect(400)
  await client.post(path).set(headers).send({ rawText: ' ' }).expect(400)
  await client
    .post(path)
    .set(headers)
    .send({ rawText: 'x'.repeat(2097153) })
    .expect(413)
  await client.post(path).set(headers).attach('file', Buffer.from(sample), 'test.exe').expect(400)
  await client
    .post(path)
    .set(headers)
    .attach('file', Buffer.from('Content-Type: multipart/mixed; boundary=X\r\n\r\n--X'), 'test.eml')
    .expect(400)
}, 20000)
it('stores only redacted evidence, preserves review history and cascades deletion', async () => {
  const res = await client
    .post(path)
    .set(headers)
    .set('X-Analysis-Config', JSON.stringify({ boundary: 'mx.example.org', brands: {} }))
    .attach('file', Buffer.from(sample), 'secret.eml')
    .expect(201)
  expect(res.text).not.toMatch(/person@|private|alert\(1\)|pixel|secret\.eml/)
  expect(res.body.findings.map((f: { id: string }) => f.id)).toContain('PH-001')
  const url = path + '/' + res.body.id
  await client
    .get(url + '/report.pdf')
    .set(headers)
    .expect(400)
  await client
    .post(url + '/reviews')
    .set(headers)
    .send({ verdict: 'Safe', reason: ' ' })
    .expect(400)
  for (const verdict of ['Suspicious', 'Phishing'])
    await client
      .post(url + '/reviews')
      .set(headers)
      .send({ verdict, reason: 'Credential request' })
      .expect(201)
  expect((await client.get(url).set(headers)).body.reviews).toHaveLength(2)
  await client
    .get(url + '/report.pdf')
    .set(headers)
    .expect('Content-Type', /pdf/)
    .expect(200)
  await client.delete(url).set(headers).expect(204)
  await client.get(url).set(headers).expect(404)
  for (const table of ['reviews', 'findings', 'evidence', 'finding_evidence', 'reports'])
    expect(
      db
        .prepare('SELECT COUNT(*) FROM ' + table)
        .pluck()
        .get(),
    ).toBe(0)
  await client
    .post(path)
    .set(headers)
    .attach('file', Buffer.from('Dear customer'), 'case.txt')
    .expect(201)
  expect((await client.get(path + '?page=2&limit=1').set(headers)).body.items).toEqual([])
}, 20000)
import { bounded } from './bounded.ts'
it('parses inert synthetic archive metadata and rejects parser limits', async () => {
  const run = (text: string) => bounded(Buffer.from(text), { boundary: '', brands: {} }, false)
  const sample = [
    'From: Test <user@example.com>',
    'Content-Type: multipart/mixed; boundary=section',
    '',
    '--section',
    'Content-Type: text/plain',
    '',
    'Meeting notes',
    '--section',
    'Content-Type: application/zip',
    'Content-Disposition: attachment; filename="private.zip"',
    '',
    'synthetic metadata only',
    '--section--',
    '',
  ].join('\r\n')
  const parsed = await run(sample)
  expect(JSON.stringify(parsed)).not.toMatch(/user@|private.zip|synthetic metadata only/)
  expect(parsed.evidence.some((e) => e.field === 'Attachment' && e.excerpt.includes('.zip'))).toBe(true)
  for (const value of ['x'.repeat(200001), 'https://example.com '.repeat(501), '--part\r\n'.repeat(101)])
    await expect(run(value)).rejects.toThrow()
}, 25000)

it('distinguishes a benign control from the same message without trusted headers', async () => {
  const rawText = [
    'From: Project team <team@example.org>',
    'Subject: [Synthetic] Meeting notes',
    'Authentication-Results: mx.example.org; spf=pass; dkim=pass; dmarc=pass',
    'Content-Type: text/plain',
    '',
    'The team meeting is on Thursday in the conference room.',
  ].join('\r\n')
  const trusted = await client
    .post(path)
    .set(headers)
    .set('X-Analysis-Config', JSON.stringify({ boundary: 'mx.example.org', brands: {} }))
    .send({ rawText })
    .expect(201)
  expect(trusted.body).toMatchObject({
    score: 0,
    provisionalVerdict: 'Safe',
    completeness: [],
    findings: [],
    latestReview: null,
  })
  const untrusted = await client.post(path).set(headers).send({ rawText }).expect(201)
  expect(untrusted.body).toMatchObject({
    score: 0,
    provisionalVerdict: 'Review required',
    latestReview: null,
  })
  expect(untrusted.body.completeness).toContain('Unverified authentication')
}, 15000)
