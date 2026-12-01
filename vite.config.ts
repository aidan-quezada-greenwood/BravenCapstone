import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/** Serves /api/search during local dev with the same handler logic Vercel runs. */
function localApi(env: Record<string, string>): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/search', async (req, res) => {
        const send = (status: number, body: unknown) => {
          res.statusCode = status
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify(body))
        }
        if (req.method !== 'POST') return send(405, { error: 'method_not_allowed', message: 'Use POST.' })
        let raw = ''
        for await (const chunk of req) raw += chunk
        let body: unknown = {}
        try {
          body = JSON.parse(raw || '{}')
        } catch {
          return send(400, { error: 'bad_json', message: 'Invalid JSON.' })
        }
        const { runSearch } = await server.ssrLoadModule('/api/_lib/search.ts')
        const out = await runSearch(body, env.TAVILY_API_KEY || process.env.TAVILY_API_KEY)
        send(out.status, out.body)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return { plugins: [react(), localApi(env)] }
})
