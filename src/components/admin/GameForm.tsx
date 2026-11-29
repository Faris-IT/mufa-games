"use client";

import { useActionState } from "react";
import { saveGame } from "@/features/admin/actions";
import { Check, Field, Message, Submit } from "@/components/ui/Form";

type G = {
  id: string; slug: string; title: string; description: string | null; developer: string | null;
  tech: string | null; controls: string | null; version: string | null; play_url: string;
  repo_url: string | null; status: string; is_featured: boolean; supports_cloud_save: boolean;
};

export default function GameForm({ game, categories, selected }: {
  game?: G; categories: { id: string; name: string }[]; selected: string[];
}) {
  const [state, action] = useActionState(saveGame, undefined);
  return (
    <form action={action} className="max-w-xl space-y-4">
      {game && <input type="hidden" name="id" value={game.id} />}
      <Message state={state} />
      <Field label="Judul" name="title" defaultValue={game?.title} required maxLength={80} />
      <Field label="Slug (URL)" name="slug" defaultValue={game?.slug} required hint="Huruf kecil, angka, dan -. Contoh: mufa-snack" />
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Deskripsi</span>
        <textarea name="description" defaultValue={game?.description ?? ""} rows={3} maxLength={1000}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2" />
      </label>
      <Field label="URL game (untuk iframe)" name="play_url" type="url" defaultValue={game?.play_url} required />
      <Field label="URL repository (opsional)" name="repo_url" type="url" defaultValue={game?.repo_url ?? ""} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Developer" name="developer" defaultValue={game?.developer ?? "Muhammad Faris"} />
        <Field label="Teknologi" name="tech" defaultValue={game?.tech ?? ""} />
        <Field label="Versi" name="version" defaultValue={game?.version ?? ""} />
        <Field label="Kontrol" name="controls" defaultValue={game?.controls ?? ""} />
      </div>
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Status</span>
        <select name="status" defaultValue={game?.status ?? "draft"}
          className="rounded-lg border border-border bg-bg px-3 py-2">
          <option value="draft">Draft (tidak tampil)</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </label>
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm text-muted">Kategori</legend>
        {categories.length === 0 && <p className="text-sm text-muted">Belum ada kategori. Tambahkan di menu Kategori.</p>}
        {categories.map((c) => (
          <Check key={c.id} name="categories" label={c.name} value={c.id} defaultChecked={selected.includes(c.id)} />
        ))}
      </fieldset>
      <Check name="is_featured" label="Game unggulan" defaultChecked={game?.is_featured} />
      <Check name="supports_cloud_save" label="Mendukung cloud save" defaultChecked={game?.supports_cloud_save} />
      <Submit>{game ? "Simpan perubahan" : "Buat game"}</Submit>
    </form>
  );
}
