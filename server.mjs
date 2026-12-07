import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

const ttsCache = new Map();
const translateCache = new Map();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (url.pathname === '/api/tts') {
    try {
      const tl = (url.searchParams.get('tl') || 'en').trim();
      const q = (url.searchParams.get('q') || '').trim().slice(0, 200);
      const slow = url.searchParams.get('slow') === '1';
      if (!q) {
        res.statusCode = 400;
        res.end('Missing q');
        return;
      }
      const key = `${tl}|${slow ? '1' : '0'}|${q}`;
      let buf = ttsCache.get(key);
      if (!buf) {
        const speedParam = slow ? '&ttsspeed=0.24' : '&ttsspeed=1';
        const up = await fetch(
          `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
            tl
          )}${speedParam}&q=${encodeURIComponent(q)}`,
          {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              Referer: 'https://translate.google.com/',
            },
          }
        );
        if (!up.ok) {
          res.statusCode = up.status;
          res.end('TTS error');
          return;
        }
        buf = Buffer.from(await up.arrayBuffer());
        if (ttsCache.size > 400) ttsCache.clear();
        ttsCache.set(key, buf);
      }
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.end(buf);
      return;
    } catch {
      res.statusCode = 500;
      res.end('TTS failed');
      return;
    }
  }

  if (url.pathname === '/api/translate') {
    try {
      const sl = (url.searchParams.get('sl') || 'auto').trim();
      const tl = (url.searchParams.get('tl') || 'en').trim();
      const q = (url.searchParams.get('q') || '').trim().slice(0, 1200);
      if (!q) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Missing q' }));
        return;
      }
      const key = `${sl}|${tl}|${q}`;
      const cached = translateCache.get(key);
      if (cached) {
        res.setHeader('Content-Type', 'application/json');
        res.end(cached);
        return;
      }
      const up = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
          sl
        )}&tl=${encodeURIComponent(tl)}&dt=t&dt=rm&q=${encodeURIComponent(q)}`,
        { headers: { 'User-Agent': 'Mozilla/5.0' } }
      );
      if (!up.ok) {
        res.statusCode = up.status;
        res.end(JSON.stringify({ error: 'Translate error' }));
        return;
      }
      const raw = await up.json();
      const segments = Array.isArray(raw?.[0]) ? raw[0] : [];
      const translatedText = segments
        .map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : ''))
        .join('')
        .trim();
      let romanization = '';
      for (const seg of segments) {
        if (typeof seg?.[3] === 'string' && seg[3].trim()) {
          romanization = seg[3].trim();
          break;
        }
        if (typeof seg?.[2] === 'string' && seg[2].trim()) {
          romanization = seg[2].trim();
        }
      }
      const payload = JSON.stringify({ translatedText: translatedText || q, romanization });
      if (translateCache.size > 1000) translateCache.clear();
      translateCache.set(key, payload);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.end(payload);
      return;
    } catch {
      res.statusCode = 500;
      res.end(JSON.stringify({ error: 'Translate failed' }));
      return;
    }
  }

  // Static files from dist/ with SPA fallback
  const safePath = path.normalize(url.pathname).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`AURELIA production server running on http://0.0.0.0:${PORT}`);
});
