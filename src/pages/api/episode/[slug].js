// src/pages/api/episode/[slug].js
// Proxy server-side — fetch getvideo dari sansekai, hindari CORS
export const prerender = false;

export async function GET({ params }) {
  const { slug } = params;
  const API_BASE = 'https://api.sansekai.my.id/api/anime';

  try {
    const res = await fetch(`${API_BASE}/getvideo?chapterUrlId=${slug}`, {
      headers: { 'Accept': 'application/json' },
    });

    if (!res.ok) {
      return new Response(JSON.stringify({ error: `API error: ${res.status}`, streams: [] }), {
        status: res.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const data = await res.json();
    // Response: { data: [{ episode_id, stream:[{link,provide}], reso[], likeCount, dislikeCount }] }
    const raw  = Array.isArray(data?.data) ? data.data[0] : (data?.data || data || {});

    const streamArr = Array.isArray(raw?.stream) ? raw.stream : [];
    const resoArr   = Array.isArray(raw?.reso)   ? raw.reso   : [];

    // Gabungkan stream + reso jadi format {name, url}
    const streams = streamArr.map((s, i) => ({
      name: resoArr[i] || s.provide || `Server ${i + 1}`,
      url:  s.link || '',
    })).filter(s => s.url);

    return new Response(JSON.stringify({
      streams,
      reso:         resoArr,
      likeCount:    raw?.likeCount    || 0,
      dislikeCount: raw?.dislikeCount || 0,
      episode_id:   raw?.episode_id   || '',
      raw,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });

  } catch (err) {
    console.error('[Proxy Episode]', err.message);
    return new Response(JSON.stringify({ error: err.message, streams: [] }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
