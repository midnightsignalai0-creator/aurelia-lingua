export default async function handler(req, res) {
  try {
    const tl = String(req.query?.tl || 'en').trim();
    const q = String(req.query?.q || '').trim().slice(0, 200);
    const slow = String(req.query?.slow || '0') === '1';

    if (!q) {
      res.status(400).send('Missing q');
      return;
    }

    const speedParam = slow ? '&ttsspeed=0.24' : '&ttsspeed=1';
    const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
      tl
    )}${speedParam}&q=${encodeURIComponent(q)}`;

    const upstream = await fetch(googleUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Referer: 'https://translate.google.com/',
      },
    });

    if (!upstream.ok) {
      res.status(upstream.status).send('TTS upstream error');
      return;
    }

    const audioBuffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, s-maxage=86400, max-age=86400');
    res.status(200).send(audioBuffer);
  } catch {
    res.status(500).send('TTS failed');
  }
}
