import { createClient } from "@/lib/supabase/server";

export type Game = {
  id: string; slug: string; title: string; description: string | null; developer: string | null;
  tech: string | null; controls: string | null; version: string | null;
  play_url: string; repo_url: string | null; categories: string[];
};

type Row = Omit<Game, "categories"> & {
  game_categories: { categories: { name: string } | { name: string }[] | null }[];
};

const SELECT =
  "id,slug,title,description,developer,tech,controls,version,play_url,repo_url,game_categories(categories(name))";

function toGame({ game_categories, ...g }: Row): Game {
  const categories = game_categories.flatMap((gc) =>
    gc.categories ? (Array.isArray(gc.categories) ? gc.categories : [gc.categories]).map((c) => c.name) : [],
  );
  return { ...g, categories };
}

export async function getGames(): Promise<Game[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("games").select(SELECT).order("created_at", { ascending: false });
  return ((data ?? []) as unknown as Row[]).map(toGame);
}

export async function getGame(slug: string): Promise<Game | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("games").select(SELECT).eq("slug", slug).maybeSingle();
  return data ? toGame(data as unknown as Row) : null;
}

async function gamesByIds(ids: string[]): Promise<Game[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("games").select(SELECT).in("id", ids);
  const byId = new Map(((data ?? []) as unknown as Row[]).map((r) => [r.id, toGame(r)]));
  return ids.flatMap((id) => byId.get(id) ?? []); // urutan mengikuti ids
}

export async function getFavoriteGames(userId: string): Promise<Game[]> {
  const supabase = await createClient();
  const { data: favs } = await supabase
    .from("user_favorites").select("game_id").eq("user_id", userId).order("created_at", { ascending: false });
  return gamesByIds((favs ?? []).map((f) => f.game_id));
}

// Game yang terakhir dimainkan (tanpa duplikat), terbaru dulu
export async function getRecentGames(userId: string, limit = 8): Promise<Game[]> {
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("game_sessions").select("game_id").eq("user_id", userId)
    .order("started_at", { ascending: false }).limit(50);
  const ids = [...new Set((rows ?? []).map((r) => r.game_id))].slice(0, limit);
  return gamesByIds(ids);
}
