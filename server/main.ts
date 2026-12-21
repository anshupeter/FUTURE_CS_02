import { open } from './db.ts'
import { app } from './api.ts'
app(open()).listen(3001, '127.0.0.1')
