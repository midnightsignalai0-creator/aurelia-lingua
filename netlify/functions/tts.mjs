export default async (request) => {
  try {
    const url = new URL(request.url);
    const tl = (url.searchParams.get('tl') || 'en').trim();
    const q = (url.searchParams.get('q') || '').trim().slice(0, 200);
    const slow = url.searchParams.get('slow') === '1';

    if (!q) return new Response('Missing q', { status: 400 });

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

    if (!upstream.ok) return new Response('TTS upstream error', { status: upstream.status });

    const buf = await upstream.arrayBuffer();
    return new Response(buf, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch {
    return new Response('TTS failed', { status: 500 });
  }
};
