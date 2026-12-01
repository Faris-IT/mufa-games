-- Fase 7: achievement platform. Dibuka dan dihitung sepenuhnya di server.

create function public.check_achievements() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  a record;
  v_cur bigint; v_target bigint; v_was timestamptz; v_unlocked int := 0;
begin
  if v_user is null then return 0; end if;

  for a in select * from public.achievements where is_active and game_id is null loop
    v_target := coalesce((a.condition->>'target')::bigint, 0);
    if v_target <= 0 then continue; end if;

    v_cur := case a.condition->>'type'
      when 'games_played'     then (select count(distinct game_id) from public.game_sessions
                                     where user_id = v_user and duration_seconds >= 30)
      when 'playtime_seconds' then (select coalesce(sum(duration_seconds), 0) from public.game_sessions
                                     where user_id = v_user)
      when 'favorites'        then (select count(*) from public.user_favorites where user_id = v_user)
      when 'reviews'          then (select count(*) from public.reviews where user_id = v_user)
      when 'level'            then (select level from public.profiles where id = v_user)
      else null
    end;
    if v_cur is null then continue; end if;

    select unlocked_at into v_was from public.user_achievements
      where user_id = v_user and achievement_id = a.id;

    insert into public.user_achievements (user_id, achievement_id, progress, unlocked_at)
    values (v_user, a.id, least(v_cur, v_target)::int, case when v_cur >= v_target then now() end)
    on conflict (user_id, achievement_id) do update
      set progress    = excluded.progress,
          unlocked_at = coalesce(public.user_achievements.unlocked_at, excluded.unlocked_at);

    -- Hadiah XP dan notifikasi hanya diberikan sekali, saat pertama kali terbuka
    if v_cur >= v_target and v_was is null then
      v_unlocked := v_unlocked + 1;
      if a.xp_reward > 0 then
        perform public.award_xp(v_user, a.xp_reward, 'achievement', a.id);
      end if;
      insert into public.notifications (user_id, type, title, body)
      values (v_user, 'achievement', 'Achievement terbuka: ' || a.name, a.description);
    end if;
  end loop;
  return v_unlocked;
end $$;
revoke execute on function public.check_achievements() from public, anon;
grant  execute on function public.check_achievements() to authenticated;

-- ping_session: sama seperti sebelumnya, ditambah pemeriksaan achievement tiap pergantian menit
create or replace function public.ping_session(p_session_id uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  s public.game_sessions;
  v_add int; v_total int; v_xp int; v_today int;
begin
  select * into s from public.game_sessions where id = p_session_id and user_id = auth.uid();
  if not found then return 0; end if;

  v_add   := least(greatest(floor(extract(epoch from (now() - coalesce(s.ended_at, s.started_at))))::int, 0), 45);
  v_total := least(s.duration_seconds + v_add, 86400);
  update public.game_sessions set duration_seconds = v_total, ended_at = now() where id = s.id;

  v_xp := (v_total / 60) - (s.duration_seconds / 60);
  if v_xp > 0 then
    select coalesce(sum(amount), 0) into v_today from public.xp_transactions
      where user_id = auth.uid() and reason = 'playtime' and created_at >= date_trunc('day', now());
    v_xp := least(v_xp, greatest(60 - v_today, 0));
    if v_xp > 0 then perform public.award_xp(auth.uid(), v_xp, 'playtime', s.id); end if;
  end if;

  if (v_total / 60) <> (s.duration_seconds / 60) then
    perform public.check_achievements();
  end if;
  return v_total;
end $$;

-- Achievement awal
insert into public.achievements (slug, name, description, category, rarity, xp_reward, icon, condition) values
  ('first-steps',   'Langkah Pertama', 'Mainkan game pertamamu minimal 30 detik.', 'First Steps',      'common', 20,  '🎮', '{"type":"games_played","target":1}'),
  ('explorer-3',    'Penjelajah',      'Coba 3 game yang berbeda.',                'Explorer',         'common', 40,  '🧭', '{"type":"games_played","target":3}'),
  ('explorer-10',   'Petualang Sejati','Coba 10 game yang berbeda.',               'Explorer',         'epic',   150, '🗺️', '{"type":"games_played","target":10}'),
  ('dedicated-1h',  'Pemain Setia',    'Bermain total selama 1 jam.',              'Dedicated Player', 'rare',   60,  '⏱️', '{"type":"playtime_seconds","target":3600}'),
  ('dedicated-10h', 'Maraton',         'Bermain total selama 10 jam.',             'Dedicated Player', 'epic',   250, '🏃', '{"type":"playtime_seconds","target":36000}'),
  ('collector-3',   'Kolektor',        'Tambahkan 3 game ke favorit.',             'Collection',       'common', 20,  '⭐', '{"type":"favorites","target":3}'),
  ('critic-1',      'Kritikus',        'Tulis review pertamamu.',                  'Community',        'common', 30,  '✍️', '{"type":"reviews","target":1}'),
  ('level-3',       'Naik Daun',       'Capai level 3.',                           'Dedicated Player', 'rare',   50,  '🚀', '{"type":"level","target":3}')
on conflict (slug) do nothing;
