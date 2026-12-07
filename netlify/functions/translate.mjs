export default async (request) => {
  try {
    const url = new URL(request.url);
    const sl = (url.searchParams.get('sl') || 'auto').trim();
    const tl = (url.searchParams.get('tl') || 'en').trim();
    const q = (url.searchParams.get('q') || '').trim().slice(0, 1200);

    if (!q) {
      return new Response(JSON.stringify({ error: 'Missing q' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      sl
    )}&tl=${encodeURIComponent(tl)}&dt=t&dt=rm&q=${encodeURIComponent(q)}`;

    const upstream = await fetch(googleUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    });

    if (!upstream.ok) {
      return new Response(JSON.stringify({ error: 'Translate upstream error' }), {
        status: upstream.status,
        headers: { 'Content-Type': 'application/json' },
      });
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

    return new Response(
      JSON.stringify({ translatedText: translatedText || q, romanization }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=86400',
        },
      }
    );
  } catch {
    return new Response(JSON.stringify({ error: 'Translate failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
