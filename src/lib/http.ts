import { log } from './logging'

export class HttpError extends Error {
  readonly status: number
  readonly url: string

  constructor(status: number, url: string) {
    super(formatHttpMessage(status, url))
    this.name = 'HttpError'
    this.status = status
    this.url = url
  }
}

export class ConnectionError extends Error {
  readonly url: string

  constructor(url: string) {
    super(`Connection failed — ${url}`)
    this.name = 'ConnectionError'
    this.url = url
  }
}

export interface HttpOptions {
  method?: string
  headers?: Record<string, string>
  body?: string
}

export async function httpGet(url: string, options: HttpOptions = {}): Promise<string> {
  const method = options.method ?? 'GET'
  const headers = options.headers ?? {}
  const body = options.body

  log.debug(`>>> ${method} ${url}`)
  log.debug(`>>> headers: ${JSON.stringify(headers)}`)

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers,
      body,
      signal: AbortSignal.timeout(30_000),
    })
  } catch (err) {
    throw new ConnectionError(url)
  }

  const status = response.status
  const text = await response.text()
  const preview = text.length > 500 ? text.slice(0, 500) + '…' : text
  log.debug(`<<< HTTP ${status} ${response.statusText}`)
  log.debug(`<<< body: ${preview}`)

  if (!response.ok) {
    throw new HttpError(status, url)
  }

  return text
}

function formatHttpMessage(status: number, url: string): string {
  switch (status) {
    case 401:
      return `HTTP 401: Unauthorized — check your API key`
    case 403:
      return `HTTP 403: Forbidden`
    case 404:
      return `HTTP 404: Not Found — ${url}`
    default:
      return `HTTP ${status} — ${url}`
  }
}