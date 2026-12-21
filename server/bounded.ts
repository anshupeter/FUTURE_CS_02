import { Worker } from 'node:worker_threads'
import type { Analysis, Config } from '../shared.ts'
export function bounded(raw: Buffer, config: Config, eml: boolean) {
  return new Promise<Analysis>((resolve, reject) => {
    const worker = new Worker(new URL('./worker.mjs', import.meta.url), {
      workerData: { raw, config, eml },
      resourceLimits: { maxOldGenerationSizeMb: 128 },
    })
    const timer = setTimeout(() => {
      reject(Error())
      void worker.terminate()
    }, 5000)
    worker.once('message', resolve)
    worker.once('error', reject)
    worker.once('exit', () => {
      clearTimeout(timer)
      reject(Error())
    })
  })
}
