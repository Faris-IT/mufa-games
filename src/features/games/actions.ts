"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function toggleFavorite(fd: FormData) {
  const gameId = z.string().uuid().safeParse(fd.get("game_id"));
  if (!gameId.success) return;
  const slug = String(fd.get("slug") ?? "");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: existing } = await supabase
    .from("user_favorites").select("game_id")
    .eq("user_id", user.id).eq("game_id", gameId.data).maybeSingle();

  if (existing) {
    await supabase.from("user_favorites").delete().eq("user_id", user.id).eq("game_id", gameId.data);
  } else {
    await supabase.from("user_favorites").insert({ user_id: user.id, game_id: gameId.data });
    await supabase.rpc("check_achievements");
  }
  revalidatePath(`/games/${slug}`);
  revalidatePath("/favorites");
}
