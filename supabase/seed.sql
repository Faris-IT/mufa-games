-- Data awal. Jalankan: npx supabase db reset (lokal) atau tempel di SQL Editor.
insert into public.categories (slug, name) values
  ('arcade','Arcade'), ('puzzle','Puzzle'), ('strategi','Strategi'),
  ('action','Action'), ('racing','Racing'), ('simulasi','Simulasi')
on conflict (slug) do nothing;

-- Contoh game (ganti play_url dengan URL game dari repo masing-masing, lalu hapus tanda komentar):
-- insert into public.games (slug, title, description, developer, tech, play_url, repo_url, status)
-- values ('mufa-snack', 'Mufa Snack', 'Game ular klasik dengan 12 mode.', 'Muhammad Faris', 'Canvas 2D',
--   'https://<url-game-kamu>/', 'https://github.com/Faris-IT/<repo-game>', 'published');
