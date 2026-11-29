-- Sesi bermain, waktu bermain, dan XP: semua ditulis lewat fungsi server-side, bukan langsung dari browser

drop policy if exists sessions_insert on public.game_sessions;
drop policy if exists sessions_update on public.game_sessions;

create function public.start_session(p_game_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not exists (select 1 from public.games where id = p_game_id and status = 'published') then
    raise exception 'game not found';
  end if;
  insert into public.game_sessions (user_id, game_id) values (auth.uid(), p_game_id) returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.start_session(uuid) from public, anon;
grant  execute on function public.start_session(uuid) to authenticated;

-- Menambah waktu bermain. Tambahan dibatasi 45 detik per ping dan tidak boleh melebihi waktu yang
-- benar-benar berlalu sejak ping terakhir, jadi mengirim ping berulang tidak menambah apa pun.
-- XP: 1 XP per menit penuh bermain, maksimal 60 XP per hari dari waktu bermain.
create function public.ping_session(p_session_id uuid) returns integer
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
  return v_total;
end $$;
revoke execute on function public.ping_session(uuid) from public, anon;
grant  execute on function public.ping_session(uuid) to authenticated;

-- Statistik profil; hanya terisi jika milik sendiri atau profil publik yang menampilkan statistik
create function public.profile_stats(p_user uuid)
returns table (total_seconds bigint, games_played bigint)
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(s.duration_seconds), 0)::bigint, count(distinct s.game_id)::bigint
  from public.game_sessions s
  where s.user_id = p_user
    and (p_user = auth.uid() or exists (
      select 1 from public.profiles p where p.id = p_user and p.is_public and p.show_stats));
$$;
grant execute on function public.profile_stats(uuid) to anon, authenticated;
