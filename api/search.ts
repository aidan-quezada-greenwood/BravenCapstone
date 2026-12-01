import type { VercelRequest, VercelResponse } from '@vercel/node'
import { runSearch } from './_lib/search.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('cache-control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST')
    return res.status(405).json({ error: 'method_not_allowed', message: 'Use POST.' })
  }
  const out = await runSearch(req.body, process.env.TAVILY_API_KEY)
  return res.status(out.status).json(out.body)
}
