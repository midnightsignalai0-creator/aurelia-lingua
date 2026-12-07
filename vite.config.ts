import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

/**
 * Built-in server middleware for authentic native-accent Google Translate TTS
 * and real-time word/sentence translation between any learner & target language.
 */
function googleTranslateProxyPlugin(): Plugin {
  const ttsCache = new Map<string, Buffer>()
  const translateCache = new Map<string, string>()

  const registerMiddleware = (middlewares: {
    use: (
      path: string,
      handler: (
        req: import('http').IncomingMessage,
        res: import('http').ServerResponse
      ) => void
    ) => void
  }) => {
    // 1. Authentic Native TTS Audio: GET /api/tts?tl=ja&q=...&slow=0|1
    middlewares.use('/api/tts', async (req, res) => {
      try {
        const url = new URL(req.url || '', 'http://localhost')
        const tl = (url.searchParams.get('tl') || 'en').trim()
        const q = (url.searchParams.get('q') || '').trim().slice(0, 200)
        const slow = url.searchParams.get('slow') === '1'

        if (!q) {
          res.statusCode = 400
          res.end('Missing q')
          return
        }

        const cacheKey = `${tl}|${slow ? '1' : '0'}|${q}`
        let audioBuffer = ttsCache.get(cacheKey)

        if (!audioBuffer) {
          const speedParam = slow ? '&ttsspeed=0.24' : '&ttsspeed=1'
          const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
            tl
          )}${speedParam}&q=${encodeURIComponent(q)}`

          const upstream = await fetch(googleUrl, {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
              Referer: 'https://translate.google.com/',
            },
          })

          if (!upstream.ok) {
            res.statusCode = upstream.status
            res.end('TTS upstream error')
            return
          }

          audioBuffer = Buffer.from(await upstream.arrayBuffer())
          if (ttsCache.size > 400) ttsCache.clear()
          ttsCache.set(cacheKey, audioBuffer)
        }

        res.setHeader('Content-Type', 'audio/mpeg')
        res.setHeader('Cache-Control', 'public, max-age=86400')
        res.end(audioBuffer)
      } catch {
        res.statusCode = 500
        res.end('TTS failed')
      }
    })

    // 2. Real-time Translation & Romanization: GET /api/translate?sl=ja&tl=ko&q=...
    middlewares.use('/api/translate', async (req, res) => {
      try {
        const url = new URL(req.url || '', 'http://localhost')
        const sl = (url.searchParams.get('sl') || 'auto').trim()
        const tl = (url.searchParams.get('tl') || 'en').trim()
        const q = (url.searchParams.get('q') || '').trim().slice(0, 1200)

        if (!q) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Missing q' }))
          return
        }

        const cacheKey = `${sl}|${tl}|${q}`
        const cached = translateCache.get(cacheKey)
        if (cached) {
          res.setHeader('Content-Type', 'application/json')
          res.end(cached)
          return
        }

        const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
          sl
        )}&tl=${encodeURIComponent(tl)}&dt=t&dt=rm&q=${encodeURIComponent(q)}`

        const upstream = await fetch(googleUrl, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        })

        if (!upstream.ok) {
          res.statusCode = upstream.status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Translate upstream error' }))
          return
        }

        const raw = (await upstream.json()) as unknown[]
        const segments = Array.isArray(raw[0]) ? (raw[0] as unknown[][]) : []
        const translatedText = segments
          .map((seg) => (typeof seg[0] === 'string' ? seg[0] : ''))
          .join('')
          .trim()

        let romanization = ''
        for (const seg of segments) {
          if (typeof seg[3] === 'string' && seg[3].trim()) {
            romanization = seg[3].trim()
            break
          }
          if (typeof seg[2] === 'string' && seg[2].trim()) {
            romanization = seg[2].trim()
          }
        }

        const payload = JSON.stringify({
          translatedText: translatedText || q,
          romanization,
        })
        if (translateCache.size > 1000) translateCache.clear()
        translateCache.set(cacheKey, payload)

        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'public, max-age=86400')
        res.end(payload)
      } catch {
        res.statusCode = 500
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ error: 'Translate failed' }))
      }
    })
  }

  return {
    name: 'google-translate-proxy',
    configureServer(server) {
      registerMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      registerMiddleware(server.middlewares)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), googleTranslateProxyPlugin()],
})
