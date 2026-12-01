import type { SearchResult } from '../data/studio'
import { useStore } from '../store'

export type SearchResponse = { results: SearchResult[]; retrievedAt: string; query: string }

export class SearchError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}

export async function searchLive(query: string, includeDomains?: string[]): Promise<SearchResponse> {
  if (useStore.getState().simulateOutage) {
    await new Promise((r) => setTimeout(r, 400))
    throw new SearchError('simulated_outage', 'Live search is unavailable (simulated outage from rehearsal tools).')
  }
  let res: Response
  try {
    res = await fetch('/api/search', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query, includeDomains, maxResults: 8 }),
    })
  } catch {
    throw new SearchError('network', 'Couldn’t reach the search service. Check the connection and try again.')
  }
  let body: unknown = null
  try {
    body = await res.json()
  } catch {
    /* non-JSON */
  }
  const b = body as { error?: string; message?: string } & Partial<SearchResponse>
  if (!res.ok || !b || !Array.isArray(b.results)) {
    throw new SearchError(b?.error ?? `http_${res.status}`, b?.message ?? `Search failed (HTTP ${res.status}).`)
  }
  return { results: b.results, retrievedAt: b.retrievedAt ?? new Date().toISOString(), query }
}
