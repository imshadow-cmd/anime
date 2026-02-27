// ============================================================
//  AnimEku — API Library
//  Base URL : https://api.sansekai.my.id/api/anime
//
//  Endpoints (dari referensi anime-main):
//    GET /latest                        → [{judul,cover,url,lastch,lastup}]
//    GET /search?query=xxx              → [{judul,cover,url,...}] atau {data:[{result:[...]}]}
//    GET /detail?urlId=xxx              → {data:[{judul,cover,rating,status,type,author,genre[],sinopsis,chapter:[{ch,url,date}]}]}
//    GET /getvideo?chapterUrlId=xxx     → {data:[{episode_id,stream:[{link,provide}],reso[],likeCount,dislikeCount}]}
// ============================================================

export const API_BASE = 'https://api.sansekai.my.id/api/anime';

// ── Generic fetcher ──────────────────────────────────────────
async function apiFetch(path = '') {
  try {
    const url = API_BASE + path;
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`);
    return await res.json();
  } catch (err) {
    console.error('[AnimEku API] Error:', path, err.message);
    return null;
  }
}

// Safe default pagination
function safePagination(page = 1) {
  return { currentPage: page, totalPages: 1, hasNext: false, hasPrev: false };
}

// ── Normalizers ───────────────────────────────────────────────
// Field dari sansekai: judul, cover, url, lastch, lastup, rating, status, type, author, genre[], sinopsis, chapter[]
export function normalizeAnime(a) {
  if (!a) return null;
  return {
    slug:     a.url      || a.slug    || a.id   || '',
    title:    a.judul    || a.title   || a.name || 'Unknown',
    image:    a.cover    || a.poster  || a.thumbnail || '',
    synopsis: a.sinopsis || a.synopsis || a.description || '',
    score:    a.rating   || a.score   || '',
    type:     a.type     || 'TV',
    status:   a.status   || '',
    episodes: a.chapter  ? a.chapter.length : (a.episodes || a.totalEpisodes || ''),
    genres:   Array.isArray(a.genre) ? a.genre : (Array.isArray(a.genres) ? a.genres : []),
    year:     a.year     || a.premiered || '',
    studio:   a.author   || a.studio    || '',
    duration: a.duration || '',
    latestEp: a.lastch   || a.latestEp  || '',
    lastup:   a.lastup   || '',
    _raw:     a,
  };
}

export function normalizeEpisode(ep, idx = 0) {
  if (!ep) return null;
  // chapter dari sansekai: { ch: "1", url: "al-150441-1135", date: "..." }
  return {
    number:    ep.ch      || ep.episode || ep.number || (idx + 1),
    slug:      ep.url     || ep.slug    || ep.id     || `episode-${idx + 1}`,
    title:     ep.title   || ep.name    || `Episode ${ep.ch || idx + 1}`,
    thumbnail: ep.thumbnail || '',
    duration:  ep.duration  || '24:00',
    aired:     ep.date    || ep.aired   || '',
    _raw:      ep,
  };
}

export function extractPagination(data) {
  const src = data?.pagination || data;
  return {
    currentPage: src?.currentPage || src?.page || 1,
    totalPages:  src?.totalPages  || src?.lastPage || 1,
    hasNext:     src?.hasNextPage  || false,
    hasPrev:     src?.hasPrevPage  || false,
  };
}

// ── API Endpoints ─────────────────────────────────────────────

// Cache sederhana agar tidak spam request ke API
let _latestCache = null;
let _latestCacheTime = 0;
const CACHE_TTL = 60 * 1000; // 1 menit

async function getLatestAll() {
  const now = Date.now();
  if (_latestCache && (now - _latestCacheTime) < CACHE_TTL) {
    return _latestCache;
  }
  const data = await apiFetch('/latest');
  const list = Array.isArray(data) ? data : [];
  _latestCache = list;
  _latestCacheTime = now;
  return list;
}

// Paginasi di sisi server dari data yang sudah di-fetch
function paginateList(allItems, page = 1, perPage = 24) {
  const total      = allItems.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const current    = Math.min(Math.max(1, page), totalPages);
  const start      = (current - 1) * perPage;
  const items      = allItems.slice(start, start + perPage);
  return {
    list: items,
    pagination: {
      currentPage: current,
      totalPages,
      hasNext: current < totalPages,
      hasPrev: current > 1,
    },
  };
}

/** Home / Latest */
export async function getHome() {
  const all = await getLatestAll();
  return {
    list: all.map(normalizeAnime).filter(Boolean),
    pagination: { currentPage: 1, totalPages: 1, hasNext: false, hasPrev: false },
    raw: all,
  };
}

export async function getLatest(page = 1) {
  const all = await getLatestAll();
  const { list, pagination } = paginateList(all, page);
  return { list: list.map(normalizeAnime).filter(Boolean), pagination };
}

/** Ongoing — paginasi dari /latest */
export async function getOngoing(page = 1) {
  const all = await getLatestAll();
  const { list, pagination } = paginateList(all, page);
  return { list: list.map(normalizeAnime).filter(Boolean), pagination };
}

/** Complete — paginasi dari /latest */
export async function getComplete(page = 1) {
  const all = await getLatestAll();
  const { list, pagination } = paginateList(all, page);
  return { list: list.map(normalizeAnime).filter(Boolean), pagination };
}

/** Movie — filter type movie dari /latest */
export async function getMovies(page = 1) {
  const all    = await getLatestAll();
  const movies = all.filter(a => (a.type || '').toLowerCase().includes('movie'));
  const { list, pagination } = paginateList(movies.length ? movies : all, page);
  return { list: list.map(normalizeAnime).filter(Boolean), pagination };
}

/** Search — GET /search?query=xxx */
export async function searchAnime(query, page = 1) {
  const q    = encodeURIComponent(query);
  const data = await apiFetch(`/search?query=${q}`);

  let list = [];
  if (Array.isArray(data)) {
    list = data;
  } else if (Array.isArray(data?.data?.[0]?.result)) {
    list = data.data[0].result;
  } else if (Array.isArray(data?.data)) {
    list = data.data;
  } else if (Array.isArray(data?.result)) {
    list = data.result;
  }

  return {
    list: list.map(normalizeAnime).filter(Boolean),
    pagination: { currentPage: 1, totalPages: 1 },
    query,
  };
}

/** Anime Detail — GET /detail?urlId=xxx
 *  Response: { data: [{ judul, cover, rating, status, type, author, genre[], sinopsis, chapter:[{ch,url,date}] }] }
 */
export async function getAnimeDetail(slug) {
  const data  = await apiFetch(`/detail?urlId=${slug}`);
  const raw   = Array.isArray(data?.data) ? data.data[0] : (data?.data || data || {});
  const anime = normalizeAnime(raw);

  const epRaw    = Array.isArray(raw?.chapter) ? raw.chapter : [];
  const episodes = epRaw.map((ep, i) => normalizeEpisode(ep, i)).filter(Boolean);

  return { anime, episodes, raw };
}

/** Episode Sources — GET /getvideo?chapterUrlId=xxx
 *  Response: { data: [{ episode_id, stream:[{link, provide}], reso[], likeCount, dislikeCount }] }
 */
export async function getEpisodeSources(animeSlug, episodeSlug) {
  const data    = await apiFetch(`/getvideo?chapterUrlId=${episodeSlug}`);
  const raw     = Array.isArray(data?.data) ? data.data[0] : (data?.data || data || {});

  const streams = Array.isArray(raw?.stream) ? raw.stream : [];
  const reso    = Array.isArray(raw?.reso)   ? raw.reso   : [];

  // Buat sources dari stream × reso
  const sources = streams.map((s, i) => ({
    name: reso[i] || s.provide || `Server ${i + 1}`,
    url:  s.link  || '',
  })).filter(s => s.url);

  return {
    sources,
    defaultIframe: sources[0]?.url || '',
    downloads: [],
    raw,
    reso,
    likeCount:    raw?.likeCount    || 0,
    dislikeCount: raw?.dislikeCount || 0,
  };
}

/** Genre */
export async function getGenres() { return DEFAULT_GENRES; }
export async function getByGenre(genre, page = 1) { return getHome(); }

// ── Defaults ──────────────────────────────────────────────────
export const DEFAULT_GENRES = [
  'Action','Adventure','Comedy','Drama','Fantasy','Horror',
  'Isekai','Mecha','Mystery','Psychological','Romance','Sci-Fi',
  'Seinen','Shoujo','Shounen','Slice of Life','Sports','Supernatural',
  'Thriller','Ecchi',
];

export const RESOLUTIONS = [
  { label: '1080p FHD', value: '1080' },
  { label: '720p HD',   value: '720'  },
  { label: '480p SD',   value: '480'  },
  { label: '360p LQ',   value: '360'  },
];

// ── Helpers ───────────────────────────────────────────────────
export function getStatusBadge(status) {
  const s = (status || '').toLowerCase();
  if (s.includes('ongoing') || s.includes('berlangsung')) return 'ongoing';
  if (s.includes('complete') || s.includes('tamat'))      return 'complete';
  if (s.includes('movie'))  return 'movie';
  return 'new';
}

export function formatScore(score) {
  const n = parseFloat(score);
  return isNaN(n) ? '—' : n.toFixed(2);
}

export function imgFallback(src) {
  return src || 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'280\' viewBox=\'0 0 200 280\'%3E%3Crect fill=\'%230e0e1c\' width=\'200\' height=\'280\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' fill=\'%235a5a7a\' font-size=\'40\' dy=\'.35em\'%3E?%3C/text%3E%3C/svg%3E';
}

// ============================================================
//  JIKAN API v4 — MyAnimeList data enrichment
//  Base: https://api.jikan.moe/v4
//
//  Endpoints yang dipakai:
//    GET /anime?q={title}&limit=1       → cari mal_id by judul
//    GET /anime/{mal_id}/full           → detail lengkap (title,synopsis,score,genres,studios,trailer,aired,episodes)
//    GET /anime/{mal_id}/characters     → karakter + voice actor
//    GET /schedules?filter={day}        → jadwal tayang hari ini
// ============================================================

export const JIKAN_BASE = 'https://api.jikan.moe/v4';

// Cache Jikan per slug agar tidak spam (rate limit 3 req/s, 60 req/min)
const _jikanCache = new Map();

async function jikanFetch(path) {
  try {
    const res = await fetch(JIKAN_BASE + path, {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Jikan HTTP ${res.status}`);
    // Jikan rate limit: tunggu sebentar jika 429
    if (res.status === 429) {
      await new Promise(r => setTimeout(r, 1000));
      return jikanFetch(path);
    }
    return await res.json();
  } catch (err) {
    console.error('[Jikan]', path, err.message);
    return null;
  }
}

/** Cari mal_id dari judul anime */
export async function jikanSearchId(title) {
  if (!title) return null;
  const cacheKey = 'search:' + title;
  if (_jikanCache.has(cacheKey)) return _jikanCache.get(cacheKey);

  const q    = encodeURIComponent(title);
  const data = await jikanFetch(`/anime?q=${q}&limit=1`);
  const id   = data?.data?.[0]?.mal_id || null;
  _jikanCache.set(cacheKey, id);
  return id;
}

/** Ambil data lengkap anime dari Jikan berdasarkan judul */
export async function getJikanData(title) {
  const cacheKey = 'full:' + title;
  if (_jikanCache.has(cacheKey)) return _jikanCache.get(cacheKey);

  const mal_id = await jikanSearchId(title);
  if (!mal_id) return null;

  // Fetch full detail + characters secara paralel
  const [fullData, charData] = await Promise.all([
    jikanFetch(`/anime/${mal_id}/full`),
    jikanFetch(`/anime/${mal_id}/characters`),
  ]);

  const anime    = fullData?.data || null;
  const charList = charData?.data || [];

  const result = {
    mal_id,
    // Info dasar
    title:       anime?.title        || anime?.title_english || '',
    titleJp:     anime?.title_japanese || '',
    synopsis:    anime?.synopsis     || '',
    score:       anime?.score        || null,
    scoredBy:    anime?.scored_by    || 0,
    rank:        anime?.rank         || null,
    popularity:  anime?.popularity   || null,
    // Metadata
    type:        anime?.type         || '',
    status:      anime?.status       || '',
    episodes:    anime?.episodes     || null,
    duration:    anime?.duration     || '',
    rating:      anime?.rating       || '',   // G, PG, PG-13, R, R+, Rx
    source:      anime?.source       || '',
    season:      anime?.season       || '',
    year:        anime?.year         || null,
    // Aired
    airedFrom:   anime?.aired?.from  || null,
    airedTo:     anime?.aired?.to    || null,
    airedString: anime?.aired?.string || '',
    // Relasi
    genres:      (anime?.genres      || []).map(g => g.name),
    themes:      (anime?.themes      || []).map(t => t.name),
    studios:     (anime?.studios     || []).map(s => s.name),
    producers:   (anime?.producers   || []).map(p => p.name),
    // Trailer
    trailerUrl:      anime?.trailer?.url         || '',
    trailerYoutubeId: anime?.trailer?.youtube_id || '',
    trailerEmbed:    anime?.trailer?.embed_url   || '',
    trailerImage:    anime?.trailer?.images?.maximum_image_url || anime?.trailer?.images?.large_image_url || '',
    // Gambar
    imageJpg:    anime?.images?.jpg?.large_image_url  || anime?.images?.jpg?.image_url  || '',
    imageWebp:   anime?.images?.webp?.large_image_url || anime?.images?.webp?.image_url || '',
    // Karakter (max 12)
    characters: charList.slice(0, 12).map(c => ({
      id:       c.character?.mal_id   || 0,
      name:     c.character?.name     || '',
      image:    c.character?.images?.jpg?.image_url || c.character?.images?.webp?.image_url || '',
      role:     c.role                || 'Supporting',
      voiceActor: c.voice_actors?.[0] ? {
        name:  c.voice_actors[0].person?.name   || '',
        image: c.voice_actors[0].person?.images?.jpg?.image_url || '',
        lang:  c.voice_actors[0].language        || '',
      } : null,
    })),
  };

  _jikanCache.set(cacheKey, result);
  return result;
}

/** Jadwal tayang hari ini dari Jikan */
export async function getJikanSchedule(day = null) {
  const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
  const today = day || days[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
  const data  = await jikanFetch(`/schedules?filter=${today}&limit=25`);
  return (data?.data || []).map(a => ({
    mal_id:       a.mal_id,
    title:        a.title,
    titleEnglish: a.title_english || '',
    image:        a.images?.jpg?.large_image_url || a.images?.jpg?.image_url || '',
    episodes:     a.episodes,
    score:        a.score,
    type:         a.type || '',
    source:       a.source || '',
    synopsis:     a.synopsis ? a.synopsis.slice(0, 200) + (a.synopsis.length > 200 ? '…' : '') : '',
    genres:       (a.genres || []).map(g => g.name),
    broadcast:    a.broadcast?.string || '',
    day:          today,
  }));
}
