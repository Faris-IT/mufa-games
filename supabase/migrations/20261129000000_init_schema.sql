-- Mufa Games — skema awal (Fase 3): 18 tabel + RLS + fungsi + storage

-- ========== ENUM ==========
create type public.user_role     as enum ('player', 'admin');
create type public.game_status   as enum ('draft', 'published', 'archived');
create type public.report_target as enum ('user', 'review', 'game');
create type public.report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
create type public.score_period  as enum ('weekly', 'monthly', 'all_time');

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ========== PROFILES ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[a-zA-Z0-9_]{3,20}$'),
  display_name text check (char_length(display_name) <= 40),
  avatar_url text,
  bio text check (char_length(bio) <= 200),
  role public.user_role not null default 'player',
  is_banned boolean not null default false,
  is_public boolean not null default true,
  show_stats boolean not null default true,
  show_favorites boolean not null default true,
  show_activity boolean not null default true,
  xp integer not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index profiles_username_lower_idx on public.profiles (lower(username));
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and not is_banned
  );
$$;

-- Profil dibuat otomatis saat pengguna mendaftar
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare uname text;
begin
  uname := regexp_replace(coalesce(new.raw_user_meta_data->>'username', ''), '[^a-zA-Z0-9_]', '', 'g');
  if char_length(uname) not between 3 and 20
     or exists (select 1 from public.profiles where lower(username) = lower(uname)) then
    uname := 'pemain_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;
  insert into public.profiles (id, username, display_name)
  values (new.id, uname, left(coalesce(new.raw_user_meta_data->>'display_name', uname), 40));
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Pengguna biasa tidak boleh mengubah role / XP / level / status banned sendiri
create function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.id := old.id; new.role := old.role; new.is_banned := old.is_banned;
    new.xp := old.xp; new.level := old.level;
  end if;
  return new;
end $$;
revoke execute on function public.guard_profile_update() from public, anon, authenticated;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ========== KATALOG ==========
create table public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  description text,
  developer text,
  tech text,
  controls text,
  version text,
  play_url text not null,            -- URL game yang di-host di repo/hosting masing-masing
  repo_url text,
  thumbnail_url text,
  status public.game_status not null default 'draft',
  is_featured boolean not null default false,
  supports_cloud_save boolean not null default false,
  leaderboard_trusted boolean not null default false,  -- true hanya jika skor divalidasi server
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger games_updated_at before update on public.games
  for each row execute function public.set_updated_at();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null
);

create table public.game_categories (
  game_id uuid not null references public.games(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (game_id, category_id)
);

-- ========== PROGRES PEMAIN ==========
create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds integer not null default 0 check (duration_seconds between 0 and 86400)
);
create index on public.game_sessions (user_id, started_at desc);
create index on public.game_sessions (game_id);

create table public.game_saves (
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  key text not null check (char_length(key) <= 100),
  value jsonb not null check (pg_column_size(value) <= 65536),
  updated_at timestamptz not null default now(),
  primary key (user_id, game_id, key)
);
create trigger game_saves_updated_at before update on public.game_saves
  for each row execute function public.set_updated_at();

create table public.leaderboards (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  name text not null,
  higher_is_better boolean not null default true,
  verified_only boolean not null default true
);

create table public.game_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  score bigint not null check (score >= 0),
  is_verified boolean not null default false,
  metadata jsonb,
  created_at timestamptz not null default now()
);
create index on public.game_scores (game_id, score desc);
create index on public.game_scores (user_id);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  game_id uuid references public.games(id) on delete cascade,  -- null = achievement platform
  name text not null,
  description text,
  category text,
  rarity text not null default 'common' check (rarity in ('common','rare','epic','legendary')),
  xp_reward integer not null default 0 check (xp_reward >= 0),
  icon text,
  condition jsonb,
  is_active boolean not null default true
);

create table public.user_achievements (
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  progress integer not null default 0,
  unlocked_at timestamptz,
  primary key (user_id, achievement_id)
);

create table public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null,
  reason text not null,
  ref_id uuid,
  created_at timestamptz not null default now()
);
create index on public.xp_transactions (user_id, created_at desc);

-- ========== SOSIAL & INTERAKSI ==========
create table public.user_favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, game_id)
);

create table public.user_follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text check (char_length(body) <= 1000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, game_id)
);
create trigger reviews_updated_at before update on public.reviews
  for each row execute function public.set_updated_at();

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  is_published boolean not null default false,
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type public.report_target not null,
  target_id uuid not null,
  reason text not null check (char_length(reason) between 3 and 500),
  status public.report_status not null default 'open',
  created_at timestamptz not null default now()
);

create table public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_table text,
  target_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

-- ========== FUNGSI ==========
-- Hanya bisa dipanggil dari server (service_role), bukan dari browser
create function public.award_xp(p_user uuid, p_amount int, p_reason text, p_ref uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare new_xp int;
begin
  insert into public.xp_transactions (user_id, amount, reason, ref_id)
  values (p_user, p_amount, p_reason, p_ref);
  update public.profiles set xp = greatest(0, xp + p_amount) where id = p_user returning xp into new_xp;
  update public.profiles set level = floor(sqrt(new_xp / 100.0))::int + 1 where id = p_user;
end $$;
revoke execute on function public.award_xp(uuid, int, text, uuid) from public, anon, authenticated;
grant  execute on function public.award_xp(uuid, int, text, uuid) to service_role;

-- Leaderboard publik: hanya skor terverifikasi dari profil publik
create function public.get_leaderboard(
  p_game_id uuid, p_period public.score_period default 'all_time', p_limit int default 50)
returns table (rank_no bigint, user_id uuid, username text, avatar_url text, best_score bigint)
language sql stable security definer set search_path = '' as $$
  with best as (
    select s.user_id, max(s.score) as best_score
    from public.game_scores s
    where s.game_id = p_game_id and s.is_verified
      and (p_period = 'all_time'
        or (p_period = 'weekly'  and s.created_at >= date_trunc('week',  now()))
        or (p_period = 'monthly' and s.created_at >= date_trunc('month', now())))
    group by s.user_id)
  select rank() over (order by b.best_score desc), b.user_id, p.username, p.avatar_url, b.best_score
  from best b join public.profiles p on p.id = b.user_id
  where p.is_public and not p.is_banned
  order by b.best_score desc
  limit least(p_limit, 100);
$$;

-- ========== RLS ==========
do $$ declare t text; begin
  foreach t in array array['profiles','games','categories','game_categories','game_sessions','game_saves',
    'leaderboards','game_scores','achievements','user_achievements','xp_transactions','user_favorites',
    'user_follows','reviews','notifications','announcements','reports','admin_logs'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- profiles
create policy profiles_read on public.profiles for select using (is_public or id = auth.uid() or public.is_admin());
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- katalog (publik baca, admin kelola)
create policy games_read on public.games for select using (status = 'published');
create policy categories_read on public.categories for select using (true);
create policy game_categories_read on public.game_categories for select using (true);
create policy leaderboards_read on public.leaderboards for select using (true);
create policy achievements_read on public.achievements for select using (is_active);
create policy announcements_read on public.announcements for select using (is_published);

-- data milik sendiri
create policy sessions_read on public.game_sessions for select to authenticated using (user_id = auth.uid());
create policy sessions_insert on public.game_sessions for insert to authenticated with check (user_id = auth.uid());
create policy sessions_update on public.game_sessions for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy saves_all on public.game_saves for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy scores_read on public.game_scores for select using (is_verified or user_id = auth.uid());
-- game_scores, xp_transactions, user_achievements: TIDAK ada policy insert -> hanya server (service_role)

create policy user_ach_read on public.user_achievements for select using (
  user_id = auth.uid() or exists (select 1 from public.profiles p
    where p.id = user_achievements.user_id and p.is_public and p.show_stats));
create policy xp_read on public.xp_transactions for select to authenticated using (user_id = auth.uid());

create policy fav_read on public.user_favorites for select using (
  user_id = auth.uid() or exists (select 1 from public.profiles p
    where p.id = user_favorites.user_id and p.is_public and p.show_favorites));
create policy fav_insert on public.user_favorites for insert to authenticated with check (user_id = auth.uid());
create policy fav_delete on public.user_favorites for delete to authenticated using (user_id = auth.uid());

create policy follows_read on public.user_follows for select using (true);
create policy follows_insert on public.user_follows for insert to authenticated with check (follower_id = auth.uid());
create policy follows_delete on public.user_follows for delete to authenticated using (follower_id = auth.uid());

-- review: baru boleh menulis setelah total main >= 60 detik
create policy reviews_read on public.reviews for select using (not is_hidden or user_id = auth.uid() or public.is_admin());
create policy reviews_insert on public.reviews for insert to authenticated with check (
  user_id = auth.uid() and exists (
    select 1 from public.game_sessions gs
    where gs.user_id = auth.uid() and gs.game_id = reviews.game_id
    having sum(gs.duration_seconds) >= 60));
create policy reviews_update on public.reviews for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy reviews_delete on public.reviews for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy reviews_admin_update on public.reviews for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy notif_read on public.notifications for select to authenticated using (user_id = auth.uid());
create policy notif_update on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notif_delete on public.notifications for delete to authenticated using (user_id = auth.uid());

create policy reports_insert on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy reports_read on public.reports for select to authenticated using (reporter_id = auth.uid() or public.is_admin());
create policy reports_admin_update on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy admin_logs_read on public.admin_logs for select to authenticated using (public.is_admin());
create policy admin_logs_insert on public.admin_logs for insert to authenticated
  with check (public.is_admin() and admin_id = auth.uid());

-- admin: kelola katalog; baca data pemain
do $$ declare t text; begin
  foreach t in array array['games','categories','game_categories','leaderboards','achievements','announcements'] loop
    execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t || '_admin_all', t);
  end loop;
  foreach t in array array['game_sessions','game_scores','user_achievements','xp_transactions',
                           'user_favorites','game_saves','notifications'] loop
    execute format('create policy %I on public.%I for select to authenticated using (public.is_admin())', t || '_admin_read', t);
  end loop;
end $$;

-- ========== STORAGE ==========
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars',    'avatars',    true, 2097152, array['image/png','image/jpeg','image/webp']),
  ('thumbnails', 'thumbnails', true, 2097152, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;

create policy avatars_read   on storage.objects for select using (bucket_id = 'avatars');
create policy avatars_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_update on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_delete on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy thumbs_read  on storage.objects for select using (bucket_id = 'thumbnails');
create policy thumbs_admin on storage.objects for all to authenticated
  using (bucket_id = 'thumbnails' and public.is_admin())
  with check (bucket_id = 'thumbnails' and public.is_admin());
