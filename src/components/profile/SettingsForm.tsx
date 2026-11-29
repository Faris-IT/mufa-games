"use client";

import { useActionState } from "react";
import { updateProfile } from "@/features/auth/actions";
import { Check, Field, Message, Submit } from "@/components/ui/Form";

type P = {
  display_name: string | null; bio: string | null; is_public: boolean;
  show_stats: boolean; show_favorites: boolean; show_activity: boolean;
};

export default function SettingsForm({ profile }: { profile: P }) {
  const [state, action] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="max-w-md space-y-4">
      <Message state={state} />
      <Field label="Nama tampilan" name="display_name" defaultValue={profile.display_name ?? ""} maxLength={40} required />
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Bio (maks. 200 karakter)</span>
        <textarea name="bio" defaultValue={profile.bio ?? ""} maxLength={200} rows={3}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2" />
      </label>
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm text-muted">Privasi</legend>
        <Check name="is_public" label="Profil publik" defaultChecked={profile.is_public} />
        <Check name="show_stats" label="Tampilkan statistik" defaultChecked={profile.show_stats} />
        <Check name="show_favorites" label="Tampilkan game favorit" defaultChecked={profile.show_favorites} />
        <Check name="show_activity" label="Tampilkan aktivitas" defaultChecked={profile.show_activity} />
      </fieldset>
      <Submit>Simpan</Submit>
    </form>
  );
}
