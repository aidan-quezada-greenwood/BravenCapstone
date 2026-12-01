export type SearchResult = {
  title: string
  url: string
  domain: string
  snippet: string
  deadline: string | null
  publishedDate?: string | null
}

export type SearchOrigin = 'live' | 'cached' | 'sample'

export type StudioItem = {
  id: string
  kind: 'event' | 'opportunity'
  title: string
  org: string
  url: string
  domain: string
  description: string
  whoFor: string
  deadline: string | null
  retrievedAt: string | null
  origin: 'live' | 'manual' | 'sample'
  status: 'saved' | 'approved' | 'rejected' | 'needs-review'
  approved?: { title: string; url: string; at: string }
  reviewNote?: string
  // events
  date?: string
  time?: string
  tz?: string
  format?: string
}

export const normalizeUrl = (u: string) => {
  try {
    const x = new URL(u.trim())
    x.hash = ''
    ;['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => x.searchParams.delete(k))
    return (x.host.replace(/^www\./, '') + x.pathname.replace(/\/$/, '') + (x.search || '')).toLowerCase()
  } catch {
    return u.trim().toLowerCase()
  }
}

export const domainOf = (u: string) => {
  try {
    return new URL(u).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/** Clearly fictional sample results, shown only when live search has never succeeded. */
export const SAMPLE_RESULTS: SearchResult[] = [
  {
    title: 'Community Health Data Fellowship 2027',
    url: 'https://example.org/riverbend/data-fellowship',
    domain: 'example.org',
    snippet: 'A paid one-year fellowship for recent graduates who want to work with community health data. Applications close December 19, 2026.',
    deadline: '2026-12-19',
  },
  {
    title: 'Spring Nonprofit Communications Internship',
    url: 'https://example.org/lakefront-alliance/communications-intern',
    domain: 'example.org',
    snippet: 'Part-time spring internship writing stories and social posts for a coalition of nonprofits. Rolling review.',
    deadline: null,
  },
  {
    title: 'Junior Board Cohort — Commons Giving Network',
    url: 'https://example.org/commons-giving/junior-board',
    domain: 'example.org',
    snippet: 'Early-career professionals learn nonprofit governance by serving a one-year term on a partner board.',
    deadline: null,
  },
]

export const STUDIO_TIPS = {
  sampleQuery: 'paid nonprofit fellowship recent graduates 2027 application',
}
