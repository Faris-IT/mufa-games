import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/components/profile/SettingsForm";

export const metadata = { title: "Pengaturan — Mufa Games" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("username,display_name,bio,is_public,show_stats,show_favorites,show_activity")
    .eq("id", user.id)
    .single();
  if (!profile) redirect("/login");
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Pengaturan akun</h1>
      <p className="mb-6 text-sm text-muted">@{profile.username} · {user.email}</p>
      <SettingsForm profile={profile} />
    </>
  );
}
