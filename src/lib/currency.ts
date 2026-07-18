import { log } from './logging'
import { httpGet } from './http'
import { cachePath, cacheSet, cacheStaleGet } from './cache'

const CBR_URL = 'https://www.cbr-xml-daily.ru/daily_json.js'
const CACHE_KEY = 'usd-rub-rate'
const FALLBACK_RATE = 85

function usdRubTtl(): number {
  const raw = process.env.AAA_USD_RUB_TTL
  if (raw === undefined || raw === '') return 86_400
  const parsed = parseInt(raw, 10)
  return Number.isFinite(parsed) ? parsed : 86_400
}

async function isFresh(): Promise<boolean> {
  const file = Bun.file(cachePath(CACHE_KEY))
  if (!(await file.exists())) return false
  if (file.size === 0) return false
  const ageMs = Date.now() - file.lastModified
  return ageMs < usdRubTtl() * 1000
}

async function readCachedRate(): Promise<number | null> {
  const file = Bun.file(cachePath(CACHE_KEY))
  if (!(await file.exists()) || file.size === 0) return null
  const text = await file.text()
  const parsed = parseFloat(text)
  return Number.isFinite(parsed) ? parsed : null
}

export async function getUsdRubRate(): Promise<number> {
  const override = process.env.AAA_USD_RUB_RATE
  if (override !== undefined && override !== '') {
    const parsed = parseFloat(override)
    if (Number.isFinite(parsed)) {
      log.debug(`getUsdRubRate: using AAA_USD_RUB_RATE override=${parsed}`)
      return parsed
    }
  }

  if (await isFresh()) {
    const cached = await readCachedRate()
    if (cached !== null) {
      log.debug(`getUsdRubRate: returning fresh cached rate=${cached}`)
      return cached
    }
  }

  try {
    log.debug(`getUsdRubRate: fetching from ${CBR_URL}`)
    const body = await httpGet(CBR_URL)
    const data = JSON.parse(body) as { Valute?: { USD?: { Value?: unknown } } }
    const value = data.Valute?.USD?.Value
    if (typeof value !== 'number') {
      throw new Error('USD.Value is not a number')
    }
    await cacheSet(CACHE_KEY, String(value))
    log.debug(`getUsdRubRate: fetched rate=${value}`)
    return value
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    log.warn(`getUsdRubRate: fetch failed (${message})`)
    const stale = await cacheStaleGet(CACHE_KEY)
    if (stale !== null) {
      const parsed = parseFloat(stale)
      if (Number.isFinite(parsed)) {
        log.warn(`getUsdRubRate: using stale cache rate=${parsed}`)
        return parsed
      }
    }
    log.warn(`getUsdRubRate: no cache available, using fallback=${FALLBACK_RATE}`)
    return FALLBACK_RATE
  }
}