// src/pages/api/batch/[slug].js
export const prerender = false;

export async function GET({ params }) {
  const { slug } = params;
  const API_BASE = 'https://www.sankavollerei.com/anime/oploverz';

  try {
    const res = await fetch(`${API_BASE}/batch/${slug}`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.sankavollerei.com/',
      },
    });
    const data = await res.json();
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
