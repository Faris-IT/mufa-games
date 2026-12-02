import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Endpoint untuk Mufa Games SDK. Dipanggil oleh halaman player (bukan langsung oleh game),
// sehingga game tidak pernah memegang token pengguna.
const envelope = z.object({
  gameId: z.string().uuid(),
  action: z.string().max(40),
  payload: z.record(z.string(), z.unknown()).default({}),
});
const key = z.string().min(1).max(100);
const err = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return err("forbidden", 403);

  const env = envelope.safeParse(await request.json().catch(() => null));
  if (!env.success) return err("bad_request", 400);
  const { gameId, action, payload } = env.data;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // ---- boleh diakses tanpa login ----
  if (action === "profile") {
    if (!user) return NextResponse.json({ authenticated: false });
    const { data: p } = await supabase.from("profiles").select("username,display_name,level,xp").eq("id", user.id).single();
    return NextResponse.json({
      authenticated: true, username: p?.username, displayName: p?.display_name, level: p?.level, xp: p?.xp,
    });
  }

  if (action === "leaderboard.get") {
    const q = z.object({
      period: z.enum(["weekly", "monthly", "all_time"]).default("all_time"),
      limit: z.number().int().min(1).max(50).default(10),
    }).safeParse(payload);
    if (!q.success) return err("bad_request", 400);
    const { data } = await supabase.rpc("get_leaderboard", { p_game_id: gameId, p_period: q.data.period, p_limit: q.data.limit });
    const entries = ((data ?? []) as { rank_no: number; username: string; best_score: number }[]).map((r) => ({
      rank: Number(r.rank_no), username: r.username, score: Number(r.best_score),
    }));
    let me: { rank: number; score: number } | null = null;
    if (user) {
      const { data: m } = await supabase.rpc("get_my_rank", { p_game_id: gameId, p_period: q.data.period });
      const row = (m as { rank_no: number; best_score: number }[] | null)?.[0];
      if (row) me = { rank: Number(row.rank_no), score: Number(row.best_score) };
    }
    return NextResponse.json({ entries, me });
  }

  // ---- wajib login ----
  if (!user) return err("unauthorized", 401);

  if (action === "score.submit") {
    const q = z.object({
      score: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
      metadata: z.record(z.string(), z.unknown()).optional(),
    }).safeParse(payload);
    if (!q.success) return err("bad_request", 400);
    const { data, error } = await supabase.rpc("submit_score", {
      p_game_id: gameId, p_score: q.data.score, p_metadata: q.data.metadata ?? null,
    });
    if (error) return err("server_error", 500);
    return NextResponse.json(data);
  }

  if (action === "achievement.unlock") {
    const q = z.object({ slug: z.string().min(1).max(80) }).safeParse(payload);
    if (!q.success) return err("bad_request", 400);
    const { data, error } = await supabase.rpc("unlock_game_achievement", { p_game_id: gameId, p_slug: q.data.slug });
    if (error) return err("server_error", 500);
    return NextResponse.json(data);
  }

  if (action === "save.get" || action === "save.set") {
    const { data: game } = await supabase
      .from("games").select("supports_cloud_save").eq("id", gameId).eq("status", "published").maybeSingle();
    if (!game?.supports_cloud_save) return err("cloud_save_disabled", 403);

    if (action === "save.get") {
      const q = z.object({ key }).safeParse(payload);
      if (!q.success) return err("bad_request", 400);
      const { data } = await supabase
        .from("game_saves").select("value").eq("user_id", user.id).eq("game_id", gameId).eq("key", q.data.key).maybeSingle();
      return NextResponse.json({ value: data?.value ?? null });
    }

    const q = z.object({ key, value: z.unknown() }).safeParse(payload);
    if (!q.success || !("value" in payload)) return err("bad_request", 400);
    const { error } = await supabase
      .from("game_saves")
      .upsert({ user_id: user.id, game_id: gameId, key: q.data.key, value: q.data.value }, { onConflict: "user_id,game_id,key" });
    if (error) return err("save_too_large_or_invalid", 400);
    return NextResponse.json({ ok: true });
  }

  return err("unknown_action", 400);
}
