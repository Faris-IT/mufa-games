"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string } | undefined;

const email = z.string().trim().email("Email tidak valid");
const password = z.string().min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter");
const username = z.string().trim().regex(/^[a-zA-Z0-9_]{3,20}$/, "Username 3–20 karakter: huruf, angka, atau _");

async function siteUrl() {
  const h = await headers();
  return h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ email, password: z.string().min(1, "Password wajib diisi") }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(p.data);
  if (error) {
    return {
      error: error.code === "email_not_confirmed"
        ? "Email belum diverifikasi. Cek kotak masuk kamu."
        : "Email atau password salah.",
    };
  }
  redirect("/");
}

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const p = z
    .object({ email, password, username, display_name: z.string().trim().max(40, "Nama tampilan maksimal 40 karakter") })
    .safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { data: free } = await supabase.rpc("username_available", { p_username: p.data.username });
  if (!free) return { error: "Username sudah dipakai." };
  const { error } = await supabase.auth.signUp({
    email: p.data.email,
    password: p.data.password,
    options: {
      emailRedirectTo: `${await siteUrl()}/auth/callback`,
      data: { username: p.data.username, display_name: p.data.display_name || p.data.username },
    },
  });
  if (error) return { error: `Pendaftaran gagal: ${error.message}` };
  return { message: "Berhasil! Cek email kamu untuk verifikasi, lalu masuk." };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestReset(_: FormState, fd: FormData): Promise<FormState> {
  const p = z.object({ email }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(p.data.email, {
    redirectTo: `${await siteUrl()}/auth/callback?next=/reset-password/update`,
  });
  return { message: "Jika email terdaftar, tautan reset password sudah dikirim." };
}

export async function updatePassword(_: FormState, fd: FormData): Promise<FormState> {
  const p = z
    .object({ password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: "Konfirmasi password tidak sama", path: ["confirm"] })
    .safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: p.data.password });
  if (error) return { error: "Gagal mengubah password. Minta tautan reset baru." };
  redirect("/");
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const p = z
    .object({
      display_name: z.string().trim().min(1, "Nama tampilan wajib diisi").max(40, "Nama tampilan maksimal 40 karakter"),
      bio: z.string().trim().max(200, "Bio maksimal 200 karakter"),
    })
    .safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const on = (k: string) => fd.get(k) === "on";
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: p.data.display_name,
      bio: p.data.bio || null,
      is_public: on("is_public"),
      show_stats: on("show_stats"),
      show_favorites: on("show_favorites"),
      show_activity: on("show_activity"),
    })
    .eq("id", user.id);
  if (error) return { error: "Gagal menyimpan pengaturan." };
  revalidatePath("/settings");
  return { message: "Pengaturan tersimpan." };
}
