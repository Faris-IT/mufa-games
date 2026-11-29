import { createClient } from "@/lib/supabase/server";

// Mengembalikan { supabase, user } jika pengguna adalah admin aktif, selain itu null
export async function getAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: p } = await supabase.from("profiles").select("role,is_banned").eq("id", user.id).maybeSingle();
  if (!p || p.role !== "admin" || p.is_banned) return null;
  return { supabase, user };
}
