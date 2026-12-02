"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import type { FormState } from "@/features/auth/actions";

const httpUrl = z.string().trim().url("URL tidak valid").refine((v) => /^https?:\/\//i.test(v), "URL harus diawali http:// atau https://");
const short = z.string().trim().max(100, "Maksimal 100 karakter");
const n = (s: string) => (s === "" ? null : s);

const gameSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Slug hanya huruf kecil, angka, dan tanda -"),
  title: z.string().trim().min(1, "Judul wajib diisi").max(80, "Judul maksimal 80 karakter"),
  description: z.string().trim().max(1000, "Deskripsi maksimal 1000 karakter"),
  developer: short, tech: short, controls: z.string().trim().max(300, "Kontrol maksimal 300 karakter"), version: short,
  play_url: httpUrl,
  repo_url: z.union([z.literal(""), httpUrl]),
  status: z.enum(["draft", "published", "archived"]),
  score_max: z.string().trim().regex(/^\d{0,15}$/, "Batas skor harus berupa angka bulat positif"),
});

export async function saveGame(_: FormState, fd: FormData): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: "Tidak diizinkan." };
  const p = gameSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const { supabase, user } = admin;
  const { id, ...v } = p.data;
  const scoreMax = Number(v.score_max);
  const row = {
    slug: v.slug, title: v.title, status: v.status,
    description: n(v.description), developer: n(v.developer), tech: n(v.tech),
    controls: n(v.controls), version: n(v.version), play_url: v.play_url, repo_url: n(v.repo_url),
    is_featured: fd.get("is_featured") === "on",
    supports_cloud_save: fd.get("supports_cloud_save") === "on",
    leaderboard_trusted: fd.get("leaderboard_trusted") === "on",
    score_max: scoreMax > 0 ? scoreMax : null,
  };

  let gameId = id;
  if (gameId) {
    const { error } = await supabase.from("games").update(row).eq("id", gameId);
    if (error) return { error: error.code === "23505" ? "Slug sudah dipakai game lain." : "Gagal menyimpan game." };
  } else {
    const { data, error } = await supabase.from("games").insert(row).select("id").single();
    if (error || !data) return { error: error?.code === "23505" ? "Slug sudah dipakai game lain." : "Gagal membuat game." };
    gameId = data.id;
  }

  const cats = fd.getAll("categories").map(String).filter((c) => z.string().uuid().safeParse(c).success);
  await supabase.from("game_categories").delete().eq("game_id", gameId);
  if (cats.length) {
    await supabase.from("game_categories").insert(cats.map((category_id) => ({ game_id: gameId, category_id })));
  }
  await supabase.from("admin_logs").insert({
    admin_id: user.id, action: id ? "game.update" : "game.create", target_table: "games", target_id: gameId,
    details: { slug: row.slug, status: row.status, leaderboard_trusted: row.leaderboard_trusted },
  });

  revalidatePath("/"); revalidatePath("/games"); revalidatePath("/admin/games"); revalidatePath("/leaderboard");
  if (!id) redirect(`/admin/games/${gameId}`);
  return { message: "Game tersimpan." };
}

export async function addCategory(_: FormState, fd: FormData): Promise<FormState> {
  const admin = await getAdmin();
  if (!admin) return { error: "Tidak diizinkan." };
  const p = z.object({
    slug: z.string().trim().regex(/^[a-z0-9-]+$/, "Slug hanya huruf kecil, angka, dan tanda -"),
    name: z.string().trim().min(1, "Nama wajib diisi").max(40, "Nama maksimal 40 karakter"),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const { error } = await admin.supabase.from("categories").insert(p.data);
  if (error) return { error: error.code === "23505" ? "Slug sudah ada." : "Gagal menambah kategori." };
  revalidatePath("/admin/categories");
  return { message: "Kategori ditambahkan." };
}

export async function deleteCategory(fd: FormData) {
  const admin = await getAdmin();
  const id = z.string().uuid().safeParse(fd.get("id"));
  if (!admin || !id.success) return;
  await admin.supabase.from("categories").delete().eq("id", id.data);
  revalidatePath("/admin/categories");
}
