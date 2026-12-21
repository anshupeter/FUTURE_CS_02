import Database from 'better-sqlite3'
import { readFileSync } from 'node:fs'
export function open(path = 'phishguard.sqlite') {
  const db = new Database(path)
  db.pragma('foreign_keys = ON')
  db.pragma('secure_delete = ON')
  db.transaction(() => {
    if (db.pragma('user_version', { simple: true }) === 0)
      db.exec(readFileSync(new URL('./001.sql', import.meta.url), 'utf8'))
  })()
  return db
}
