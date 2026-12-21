import { parentPort, workerData } from 'node:worker_threads'
import { register } from 'tsx/esm/api'
register()
const { parse } = await import('./parser.ts')
const { analyze } = await import('./rules.ts')
const { raw, config, eml } = workerData
parentPort.postMessage(analyze(await parse(Buffer.from(raw), config.boundary, eml), config.brands))
