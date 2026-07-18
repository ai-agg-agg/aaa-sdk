import { log } from './logging'

export function cacheDir(): string {
  return process.env.AAA_CACHE_DIR ?? `${Bun.env.HOME}/.cache/aaa`
}

export function ttlSeconds(): number {
  return parseInt(process.env.AAA_CACHE_TTL ?? '3600', 10)
}

export function cachePath(key: string): string {
  return `${cacheDir()}/${key}.json`
}

export async function isCacheFresh(key: string): Promise<boolean> {
  const file = Bun.file(cachePath(key))
  const exists = await file.exists()
  if (!exists) return false
  const size = file.size
  if (size === 0) return false
  const lastModified = file.lastModified
  const ttlMs = ttlSeconds() * 1000
  return Date.now() - lastModified < ttlMs
}

export async function cacheGet(key: string): Promise<string | null> {
  if (!(await isCacheFresh(key))) return null
  return await Bun.file(cachePath(key)).text()
}

export async function cacheSet(key: string, data: string): Promise<void> {
  const path = cachePath(key)
  const slash = path.lastIndexOf('/')
  const dir = slash > 0 ? path.slice(0, slash) : path
  await Bun.$`mkdir -p ${dir}`
  await Bun.write(path, data)
}

export async function cacheStaleGet(key: string): Promise<string | null> {
  const file = Bun.file(cachePath(key))
  if (!(await file.exists())) return null
  log.warn(`Using stale cache for '${key}'`)
  return await file.text()
}
