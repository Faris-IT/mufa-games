-- Fase 8 + 9: skor terverifikasi, leaderboard, dan fungsi untuk Mufa Games SDK

alter table public.games
  add column score_max bigint check (score_max is null or score_max > 0);  -- batas kewajaran skor (opsional)

-- Pemain harus punya sesi bermain aktif (15 menit terakhir) untuk game tersebut
create function public.has_recent_session(p_game_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.game_sessions
    where user_id = auth.uid() and game_id = p_game_id
      and coalesce(ended_at, started_at) > now() - interval '15 minutes');
$$;
revoke execute on function public.has_recent_session(uuid) from public, anon, authenticated;

-- Kirim skor. Skor hanya dianggap terverifikasi (tampil di leaderboard publik) jika game ditandai
-- leaderboard_trusted oleh admin. Skor lain tetap disimpan tetapi tidak dipublikasikan.
create function public.submit_score(p_game_id uuid, p_score bigint, p_metadata jsonb default null)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  g public.games;
  v_user uuid := auth.uid();
  v_recent int; v_hour int; v_meta jsonb := p_metadata;
begin
  if v_user is null then return jsonb_build_object('accepted', false, 'reason', 'unauthenticated'); end if;

  select * into g from public.games where id = p_game_id and status = 'published';
  if not found then return jsonb_build_object('accepted', false, 'reason', 'game_not_found'); end if;

  if p_score is null or p_score < 0 or (g.score_max is not null and p_score > g.score_max) then
    return jsonb_build_object('accepted', false, 'reason', 'invalid_score');
  end if;
  if not public.has_recent_session(p_game_id) then
    return jsonb_build_object('accepted', false, 'reason', 'no_active_session');
  end if;

  select count(*) into v_recent from public.game_scores
    where user_id = v_user and game_id = p_game_id and created_at > now() - interval '5 seconds';
  select count(*) into v_hour from public.game_scores
    where user_id = v_user and game_id = p_game_id and created_at > now() - interval '1 hour';
  if v_recent > 0 or v_hour >= 100 then
    return jsonb_build_object('accepted', false, 'reason', 'rate_limited');
  end if;

  if v_meta is not null and pg_column_size(v_meta) > 2048 then v_meta := null; end if;
  insert into public.game_scores (user_id, game_id, score, is_verified, metadata)
  values (v_user, p_game_id, p_score, g.leaderboard_trusted, v_meta);

  return jsonb_build_object('accepted', true, 'verified', g.leaderboard_trusted);
end $$;
revoke execute on function public.submit_score(uuid, bigint, jsonb) from public, anon;
grant  execute on function public.submit_score(uuid, bigint, jsonb) to authenticated;

-- Peringkat pemain yang sedang login
create function public.get_my_rank(p_game_id uuid, p_period public.score_period default 'all_time')
returns table (rank_no bigint, best_score bigint)
language sql stable security definer set search_path = '' as $$
  with best as (
    select s.user_id, max(s.score) as best_score
    from public.game_scores s
    join public.profiles p on p.id = s.user_id
    where s.game_id = p_game_id and s.is_verified and not p.is_banned
      and (p.is_public or p.id = auth.uid())
      and (p_period = 'all_time'
        or (p_period = 'weekly'  and s.created_at >= date_trunc('week',  now()))
        or (p_period = 'monthly' and s.created_at >= date_trunc('month', now())))
    group by s.user_id),
  ranked as (select user_id, best_score, rank() over (order by best_score desc) as r from best)
  select r, best_score from ranked where user_id = auth.uid();
$$;
revoke execute on function public.get_my_rank(uuid, public.score_period) from public, anon;
grant  execute on function public.get_my_rank(uuid, public.score_period) to authenticated;

-- Achievement khusus game yang dibuka oleh game lewat SDK (condition: {"type":"sdk_unlock"}).
-- Klaim ini berasal dari game, jadi dibatasi: harus ada sesi aktif dan hadiah XP maksimal 100.
create function public.unlock_game_achievement(p_game_id uuid, p_slug text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  a public.achievements;
  v_user uuid := auth.uid();
begin
  if v_user is null then return jsonb_build_object('accepted', false, 'reason', 'unauthenticated'); end if;

  select * into a from public.achievements
    where slug = p_slug and game_id = p_game_id and is_active and condition->>'type' = 'sdk_unlock';
  if not found then return jsonb_build_object('accepted', false, 'reason', 'achievement_not_found'); end if;
  if not public.has_recent_session(p_game_id) then
    return jsonb_build_object('accepted', false, 'reason', 'no_active_session');
  end if;
  if exists (select 1 from public.user_achievements
             where user_id = v_user and achievement_id = a.id and unlocked_at is not null) then
    return jsonb_build_object('accepted', true, 'already', true);
  end if;

  insert into public.user_achievements (user_id, achievement_id, progress, unlocked_at)
  values (v_user, a.id, 1, now())
  on conflict (user_id, achievement_id) do update
    set progress = 1, unlocked_at = coalesce(public.user_achievements.unlocked_at, now());

  if a.xp_reward > 0 then
    perform public.award_xp(v_user, least(a.xp_reward, 100), 'achievement', a.id);
  end if;
  insert into public.notifications (user_id, type, title, body)
  values (v_user, 'achievement', 'Achievement terbuka: ' || a.name, a.description);

  return jsonb_build_object('accepted', true, 'already', false);
end $$;
revoke execute on function public.unlock_game_achievement(uuid, text) from public, anon;
grant  execute on function public.unlock_game_achievement(uuid, text) to authenticated;
