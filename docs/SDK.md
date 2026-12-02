# Mufa Games SDK (v0.1)

SDK JavaScript kecil yang dipasang di dalam game agar game bisa memakai akun, skor, cloud save, dan achievement platform.

## Cara kerja
Game berjalan di `iframe`. SDK mengirim pesan (`postMessage`) ke halaman platform, dan halaman platform memanggil `/api/sdk`
memakai sesi login pemain. **Game tidak pernah memegang token atau kunci apa pun.** Platform hanya menerima pesan dari iframe
yang benar dan dari origin URL game yang terdaftar.

```
Game (iframe) -> SDK -> postMessage -> Halaman platform -> /api/sdk -> Supabase (fungsi server-side)
```

## Memasang
```html
<script src="https://<alamat-platform>/sdk/mufa-games-sdk.js"></script>
<script>
  const mufa = await MufaGames.init({ gameId: "mufa-snack" }); // gameId = slug game di platform

  const player = await mufa.player.getProfile();        // { authenticated, username, displayName, level, xp }
  const r = await mufa.scores.submit({ score: 1200 });   // { accepted, verified } atau { accepted:false, reason }
  await mufa.save.set("level", 5);
  const level = await mufa.save.get("level");            // null jika belum ada
  await mufa.achievements.unlock("mufa-snack-first-win");
  const lb = await mufa.leaderboards.get({ period: "weekly", limit: 10 }); // { entries:[{rank,username,score}], me }
</script>
```
Jika game dibuka di luar platform, SDK otomatis masuk **mode offline**: `save` memakai `localStorage`, skor dan achievement tidak dikirim,
dan semua panggilan tetap aman dipanggil.

## Aturan keamanan (diterapkan di server)
- **Skor** hanya diterima jika pemain login, punya sesi bermain aktif untuk game itu (15 menit terakhir), tidak melebihi `score_max`,
  dan tidak melewati batas kecepatan (1 skor / 5 detik, 100 skor / jam).
- Skor **tampil di leaderboard publik hanya jika game ditandai "Leaderboard tepercaya"** oleh admin. Skor game lain tetap disimpan
  sebagai tidak terverifikasi.
- **Cloud save** hanya jika game ditandai "Mendukung cloud save". Maksimal 64 KB per kunci.
- **Achievement khusus game** harus dibuat admin dengan `condition = {"type":"sdk_unlock"}`. Klaim dari game ini hanya sah selama ada sesi
  aktif, dan hadiah XP dibatasi 100. Slug achievement harus unik di seluruh platform, jadi awali dengan slug game.

## Membuat achievement khusus game (SQL Editor)
```sql
insert into public.achievements (slug, name, description, category, rarity, xp_reward, icon, condition, game_id)
select 'sdk-demo-first-click', 'Klik Pertama', 'Klik tombol di game demo.', 'Game Master', 'common', 10, '🖱️',
       '{"type":"sdk_unlock"}', id
from public.games where slug = 'sdk-demo';
```

## Mencoba tanpa mengubah game-mu: halaman demo
1. Admin → Tambah game: slug `sdk-demo`, URL game `http://localhost:3000/sdk/demo.html`, status Published,
   centang "Mendukung cloud save" dan "Leaderboard tepercaya", batas skor `100000`.
2. Jalankan SQL achievement di atas.
3. Login, buka game itu, klik beberapa kali, lalu coba tombol Kirim skor, Simpan, Muat, Buka achievement, dan Leaderboard.
4. Lihat peringkatnya di halaman `/leaderboard`.

Halaman demo di origin yang sama dengan platform hanya untuk pengembangan. Jangan menaruh game pihak ketiga di origin platform.
