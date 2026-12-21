import { useEffect, useState } from 'react'
import type { Config } from '../shared.ts'
export const base = '/api/v1'
export async function request<T>(
  path: string,
  body?: object,
  method = body ? 'POST' : 'GET',
): Promise<T> {
  const form = body instanceof FormData
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body && !form ? { 'Content-Type': 'application/json' } : {}),
      ...(path === '/investigations' && body ? { 'X-Analysis-Config': JSON.stringify(config()) } : {}),
    },
    body: form ? body : JSON.stringify(body),
  })
  if (!res.ok) throw Error((await res.json()).error.message)
  return res.status === 204 ? (undefined as T) : res.json()
}
export function config(): Config {
  return JSON.parse(localStorage.config || '{"boundary":"","brands":{}}')
}
export function useData<T>(path: string, revision = 0) {
  const [state, set] = useState<{ key: string; data?: T; error?: string }>({ key: '' })
  const key = path + '#' + revision
  useEffect(() => {
    let live = true
    if (path)
      request<T>(path)
        .then((data) => {
          if (live) set({ key, data })
        })
        .catch((e) => {
          if (live) set({ key, error: e.message })
        })
    return () => {
      live = false
    }
  }, [key, path])
  return state.key === key ? state : { data: undefined, error: undefined }
}
