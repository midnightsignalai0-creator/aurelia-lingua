export default async function handler(req, res) {
  try {
    const sl = String(req.query?.sl || 'auto').trim();
    const tl = String(req.query?.tl || 'en').trim();
    const q = String(req.query?.q || '').trim().slice(0, 1200);

    if (!q) {
      res.status(400).json({ error: 'Missing q' });
      return;
    }

    const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      sl
    )}&tl=${encodeURIComponent(tl)}&dt=t&dt=rm&q=${encodeURIComponent(q)}`;

    const upstream = await fetch(googleUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!upstream.ok) {
      res.status(upstream.status).json({ error: 'Translate upstream error' });
      return;
    }

    const raw = await upstream.json();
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

    res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=86400');
    res.status(200).json({
      translatedText: translatedText || q,
      romanization,
    });
  } catch {
    res.status(500).json({ error: 'Translate failed' });
  }
}
