import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const body = z.object({ gameId: z.string().uuid().optional(), sessionId: z.string().uuid().optional() });

// POST { gameId }    -> mulai sesi, balas { sessionId }
// POST { sessionId } -> ping (menambah waktu bermain)
export async function POST(request: Request) {
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { gameId, sessionId } = parsed.data;
  if (sessionId) {
    await supabase.rpc("ping_session", { p_session_id: sessionId });
    return NextResponse.json({ ok: true });
  }
  if (gameId) {
    const { data, error } = await supabase.rpc("start_session", { p_game_id: gameId });
    if (error) return NextResponse.json({ error: "bad_request" }, { status: 400 });
    return NextResponse.json({ sessionId: data });
  }
  return NextResponse.json({ error: "bad_request" }, { status: 400 });
}
