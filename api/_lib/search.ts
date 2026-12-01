/**
 * Live opportunity search via Tavily (free tier). The API key stays on the server:
 * set TAVILY_API_KEY in the Vercel project's environment variables.
 */
export type ApiResult = { title: string; url: string; domain: string; snippet: string; deadline: string | null; publishedDate: string | null }
export type ApiResponse =
  | { status: 200; body: { query: string; retrievedAt: string; results: ApiResult[] } }
  | { status: number; body: { error: string; message: string } }

const MONTHS: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 }

/** Find a deadline only when the source text states one next to a deadline word. */
export function extractDeadline(text: string): string | null {
  const re = /(deadline|apply by|applications? (?:are )?due|due by|closes?|close on|submit by)[^.\n]{0,40}?\b(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s*(20\d\d)?/i
  const m = text.match(re)
  if (!m) return null
  const mon = MONTHS[m[2].toLowerCase().slice(0, 3)]
  const day = Number(m[3])
  if (!mon || day < 1 || day > 31) return null
  const year = m[4] ? Number(m[4]) : new Date().getUTCFullYear()
  return `${year}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

const domainOf = (u: string) => {
  try {
    return new URL(u).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

export async function runSearch(input: unknown, apiKey: string | undefined): Promise<ApiResponse> {
  const b = (input ?? {}) as { query?: unknown; includeDomains?: unknown; maxResults?: unknown }
  const query = typeof b.query === 'string' ? b.query.trim().slice(0, 300) : ''
  if (query.length < 3) return { status: 400, body: { error: 'bad_query', message: 'Enter at least three characters.' } }
  const includeDomains = Array.isArray(b.includeDomains)
    ? b.includeDomains.filter((d): d is string => typeof d === 'string' && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(d)).slice(0, 5)
    : undefined
  const maxResults = Math.min(Math.max(Number(b.maxResults) || 8, 1), 10)
  if (!apiKey) {
    return { status: 503, body: { error: 'not_configured', message: 'Live search isn’t configured yet. Add TAVILY_API_KEY to the server environment.' } }
  }
  let res: Response
  try {
    res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        query,
        search_depth: 'basic',
        topic: 'general',
        max_results: maxResults,
        include_answer: false,
        ...(includeDomains?.length ? { include_domains: includeDomains } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    })
  } catch (e) {
    return { status: 502, body: { error: 'upstream_unreachable', message: `The search provider didn’t respond (${e instanceof Error ? e.name : 'error'}).` } }
  }
  if (!res.ok) {
    const code = res.status === 401 || res.status === 403 ? 'bad_key' : res.status === 429 || res.status === 432 ? 'quota' : 'upstream_error'
    const msg =
      code === 'bad_key' ? 'The search provider rejected the API key.' : code === 'quota' ? 'The free search quota is used up for now.' : `The search provider returned an error (HTTP ${res.status}).`
    return { status: 502, body: { error: code, message: msg } }
  }
  const data = (await res.json()) as { results?: { title?: string; url?: string; content?: string; published_date?: string }[] }
  const results: ApiResult[] = (data.results ?? [])
    .filter((r) => r.url && r.title)
    .map((r) => ({
      title: String(r.title).slice(0, 200),
      url: String(r.url),
      domain: domainOf(String(r.url)),
      snippet: String(r.content ?? '').replace(/\s+/g, ' ').slice(0, 500),
      deadline: extractDeadline(`${r.title} ${r.content ?? ''}`),
      publishedDate: r.published_date ?? null,
    }))
  return { status: 200, body: { query, retrievedAt: new Date().toISOString(), results } }
}
