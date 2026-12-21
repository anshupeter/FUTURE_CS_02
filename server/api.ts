import express, { type ErrorRequestHandler } from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import multer from 'multer'
import { createHash, randomUUID } from 'node:crypto'
import { z } from 'zod'
import type Database from 'better-sqlite3'
import { caps, version, maxBytes, verdicts } from '../shared.ts'
import { repository } from './repository.ts'
import { rules } from './rules.ts'
import { bounded } from './bounded.ts'
import { clean } from './privacy.ts'
import { report } from './report.ts'

const host = z
  .string()
  .toLowerCase()
  .max(253)
  .regex(/^(?:[a-z0-9-]{1,63}\.)+[a-z]{2,63}$/)
const settings = z.object({
  boundary: z.union([z.literal(''), host]),
  brands: z
    .record(z.string().regex(/^[a-zA-Z0-9]{1,40}$/), host)
    .refine((v) => Object.keys(v).length <= 50),
})
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fields: 0, fileSize: maxBytes + 1 },
}).single('file')
const query = z
  .object({
    page: z.coerce.number().int().min(1).max(1e7).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(30),
    verdict: z.enum([...verdicts, 'Pending', 'Reviewed', '']).default(''),
    q: z.string().max(180).default(''),
  })
  .strict()
export function app(db: Database.Database) {
  const api = express(),
    repo = repository(db)
  const router = express.Router()
  const allowed = ['127.0.0.1:3001', '127.0.0.1:5173', 'localhost:5173']
  api.use(
    helmet({
      crossOriginOpenerPolicy: false,
      strictTransportSecurity: false,
      contentSecurityPolicy: {
        directives: { upgradeInsecureRequests: null, defaultSrc: ["'self'"], objectSrc: ["'none'"] },
      },
    }),
  )
  api.use((req, res, next) => {
    const origin = req.headers.origin
    res.set('Cache-Control', 'no-store')
    if (
      !allowed.includes(req.headers.host || '') ||
      req.headers['sec-fetch-site'] === 'cross-site' ||
      ((origin || req.method !== 'GET') && !allowed.some((h) => origin === 'http://' + h))
    ) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Local requests only' } })
      return
    }
    next()
  })
  api.use('/api/v1', router)
  router.use(
    rateLimit({
      limit: 150,
      windowMs: 60000,
      message: { error: { code: 'LIMIT', message: 'Try again in a minute' } },
    }),
  )
  router.use(express.json({ limit: maxBytes + 65536, inflate: false }))
  router.get('/health', (_, res) => res.json({ ok: true }))
  router.get('/rules', (_, res) => res.json({ rules, caps, version }))
  router.get('/dashboard', (_, res) => res.json(repo.dashboard()))
  router.get('/investigations', (req, res) => {
    const { page, limit, verdict, q } = query.parse(req.query)
    res.json(repo.list(page, limit, verdict, q))
  })
  let busy = false
  router.post('/investigations', upload, async (req, res) => {
    if (busy) {
      res.status(429).json({ error: { code: 'BUSY', message: 'Analysis in progress' } })
      return
    }
    const config = settings.parse(
      JSON.parse(req.get('X-Analysis-Config') || '{"boundary":"","brands":{}}'),
    )
    const file = req.file
    const source = file
      ? z
          .enum(['eml', 'txt'])
          .parse(
            file.originalname.split('.').length > 1
              ? file.originalname.split('.').pop()?.toLowerCase()
              : '',
          )
      : 'paste'
    const raw =
      file?.buffer ??
      Buffer.from(
        z
          .object({ rawText: z.string().min(1) })
          .strict()
          .parse(req.body).rawText,
      )
    if (raw.length > maxBytes) {
      res.status(413).json({ error: { code: 'SIZE', message: 'Maximum size is 2 MiB' } })
      return
    }
    busy = true
    let data
    try {
      data = await bounded(raw, config, source === 'eml')
    } catch {
      res
        .status(400)
        .json({
          error: { code: 'PARSE', message: 'Invalid or incomplete source, or analysis limit reached' },
        })
      return
    } finally {
      busy = false
    }
    res.status(201).json(repo.save(data, source, createHash('sha256').update(raw).digest('hex')))
  })
  const path = '/investigations/:id'
  router.param('id', (_req, res, next, id) => {
    if (!z.uuid().safeParse(id).success) {
      res.status(400).json({ error: { code: 'ID', message: 'Invalid case ID' } })
      return
    }
    const item = repo.get(id)
    if (!item) {
      res.status(404).json({ error: { code: 'MISSING', message: 'Case not found' } })
      return
    }
    res.locals.item = item
    next()
  })
  router.get(path, (_, res) => res.json(res.locals.item))
  router.post(path + '/reviews', (req, res) => {
    const { verdict, reason } = z
      .object({
        verdict: z.enum(verdicts),
        reason: z.string().trim().min(1).max(1000).transform(clean).pipe(z.string().min(1)),
      })
      .strict()
      .parse(req.body)
    db.prepare('INSERT INTO reviews VALUES(?,?,?,?,?)').run(
      randomUUID(),
      req.params.id,
      verdict,
      reason,
      new Date().toISOString(),
    )
    res.status(201).json(repo.get(String(req.params.id)))
  })
  router.delete(path, (req, res) => {
    db.prepare('DELETE FROM investigations WHERE id=?').run(req.params.id)
    res.status(204).end()
  })
  router.get(path + '/report.pdf', async (req, res) => {
    const item = res.locals.item
    if (!item.latestReview) {
      res.status(400).json({ error: { code: 'REVIEW', message: 'Review required' } })
      return
    }
    const pdf = await report(item)
    db.prepare(
      'INSERT INTO reports SELECT ?,investigation_id,?,id,? FROM reviews WHERE investigation_id=? ORDER BY rowid DESC LIMIT 1',
    ).run(randomUUID(), new Date().toISOString(), version, item.id)
    res.attachment('phishguard-' + item.id + '.pdf').send(pdf)
  })
  api.use((_req, res) =>
    res.status(404).json({ error: { code: 'MISSING', message: 'Route not found' } }),
  )
  const errors: ErrorRequestHandler = (err, _req, res, _next) => {
    if (res.headersSent) return _next(err)
    const status =
      err.status === 413 || err.code === 'LIMIT_FILE_SIZE'
        ? 413
        : err instanceof z.ZodError ||
            err instanceof SyntaxError ||
            err instanceof multer.MulterError ||
            err.status === 400
          ? 400
          : 500
    res
      .status(status)
      .json({
        error: {
          code: String(status),
          message:
            status === 413
              ? 'Maximum size is 2 MiB'
              : status === 400
                ? 'Check input format and required fields'
                : 'Local service error',
        },
      })
  }
  api.use(errors)
  return api
}
