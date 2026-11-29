# Mufa Games

Platform game browser full-stack: Next.js + React + TypeScript + Tailwind CSS, Supabase, Cloudflare Workers. Target biaya Rp0.

## Menjalankan
```bash
npm install
cp .env.example .env.local   # isi kunci Supabase (Fase 3)
npm run dev
```
Taruh build game di `public/games/<slug>/index.html`, lalu daftarkan di `src/lib/games.ts`.

## Roadmap
- [x] Fase 1 — Project Initialization (scaffold ini)
- [~] Fase 4 — Core platform: homepage, katalog+search, detail, player (versi awal, data lokal)
- [ ] Fase 2 UI/UX, Fase 3 Database, Fase 5 Auth, ... lihat blueprint

## Deploy (Cloudflare Workers)
`npm run deploy:cf` — gunakan subdomain workers.dev, jangan aktifkan billing.
