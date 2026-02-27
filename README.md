# 🎌 AnimEku — アニメク
### Website Streaming Anime Full Astro

> Nonton anime subtitle Indonesia terlengkap dengan desain Jepang modern & wibu aesthetic

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Jalankan dev server
npm run dev

# 3. Buka browser
# → http://localhost:4321
```

---

## 📁 Struktur Project

```
animeku/
├── public/
│   ├── favicon.svg
│   └── styles/
│       └── global.css
├── src/
│   ├── components/
│   │   ├── AnimeCard.astro       # Kartu anime reusable
│   │   ├── HeroSpotlight.astro   # Hero carousel utama
│   │   └── VideoPlayer.astro     # Player streaming lengkap
│   ├── layouts/
│   │   └── BaseLayout.astro      # Layout dengan Navbar + Footer
│   ├── lib/
│   │   └── api.js                # Semua API functions
│   ├── pages/
│   │   ├── index.astro           # Beranda
│   │   ├── ongoing.astro         # Anime ongoing
│   │   ├── complete.astro        # Anime selesai
│   │   ├── movie.astro           # Film anime
│   │   ├── search.astro          # Halaman pencarian
│   │   ├── 404.astro             # Halaman 404
│   │   ├── anime/
│   │   │   └── [slug].astro      # Detail anime
│   │   ├── genre/
│   │   │   ├── index.astro       # Daftar genre
│   │   │   └── [genre].astro     # Anime per genre
│   │   └── watch/
│   │       └── [slug]/
│   │           └── [episode].astro  # Halaman streaming
│   └── styles/
│       └── global.css            # Global CSS
├── astro.config.mjs
└── package.json
```

---

## ✨ Fitur Lengkap

### 🎬 Streaming
- ✅ Video player iframe embed
- ✅ Multi-server switching (Server 1, 2, 3, dst)
- ✅ Resolusi selector: 360p / 480p / 720p / 1080p FHD
- ✅ Tombol Episode Sebelumnya / Berikutnya
- ✅ Download episode
- ✅ Keyboard shortcut: `Alt+← / Alt+→`
- ✅ Sidebar episode list dengan pencarian & scroll aktif

### 🏠 Tampilan Utama
- ✅ Hero Spotlight dengan auto-carousel (7 detik)
- ✅ Strip thumbnail navigasi kanan
- ✅ Anime Terbaru grid
- ✅ Ongoing horizontal scroll
- ✅ Complete anime grid
- ✅ Top Anime sidebar ranking
- ✅ Genre filter pills
- ✅ Jadwal tayang widget
- ✅ Genre cloud sidebar

### 📱 Halaman
- ✅ `/` — Beranda
- ✅ `/ongoing` — Anime ongoing + pagination
- ✅ `/complete` — Anime selesai + pagination
- ✅ `/movie` — Film anime + pagination
- ✅ `/genre` — Daftar semua genre
- ✅ `/genre/[genre]` — Anime per genre
- ✅ `/search?q=...` — Pencarian + live dropdown
- ✅ `/anime/[slug]` — Detail anime + daftar episode
- ✅ `/watch/[slug]/[episode]` — Streaming player
- ✅ `/404` — Halaman not found

### 🎨 Desain
- ✅ Tema Dark Japanese × Modern × Wibu
- ✅ Font: Noto Sans JP + Zen Dots + Rajdhani + Orbitron
- ✅ Palette: Deep Void, Merah Aksen, Neon Pink/Blue/Green
- ✅ Noise texture overlay
- ✅ Scan lines effect pada hero
- ✅ Gradient glow navbar
- ✅ Japanese watermark dekoratif
- ✅ Animasi hover + fade-up
- ✅ Status bar berwarna pada card
- ✅ Mobile responsive full

---

## 🔌 API

Base URL: `https://www.sankavollerei.com/anime/otakudesu`

| Endpoint | Deskripsi |
|---|---|
| `/` | Latest / Home |
| `/ongoing?page=N` | Anime ongoing |
| `/complete?page=N` | Anime selesai |
| `/movie?page=N` | Film anime |
| `/search/{query}` | Pencarian |
| `/{slug}` | Detail anime |
| `/{slug}/{episode}` | Streaming sources |
| `/genre/{genre}` | Anime by genre |

---

## 🛠 Build & Deploy

```bash
# Build untuk production
npm run build

# Preview build
npm run preview

# Deploy ke Vercel
npx vercel

# Deploy ke Netlify
npx netlify deploy --prod --dir=dist
```

---

## 📦 Dependencies

```json
{
  "astro": "^4.16.0"
}
```

> Zero external UI framework — murni Astro + Vanilla JS

---

*アニメは人生だ — Anime wa jinsei da*  
*Dibuat dengan ❤️ untuk para wibu 🎌*
