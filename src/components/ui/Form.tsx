"use client";

import { useFormStatus } from "react-dom";
import type { FormState } from "@/features/auth/actions";

export function Field(props: {
  label: string; name: string; type?: string; defaultValue?: string;
  autoComplete?: string; hint?: string; required?: boolean; maxLength?: number;
}) {
  const { label, hint, ...rest } = props;
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-muted">{label}</span>
      <input {...rest} className="w-full rounded-lg border border-border bg-bg px-3 py-2" />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Check({ name, label, defaultChecked, value }: {
  name: string; label: string; defaultChecked?: boolean; value?: string;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="size-4 accent-brand" />
      {label}
    </label>
  );
}

export function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="w-full rounded-lg bg-brand px-4 py-2 font-medium text-white disabled:opacity-60">
      {pending ? "Memproses…" : children}
    </button>
  );
}

export function Message({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error) return <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{state.error}</p>;
  if (state.message) return <p role="status" className="rounded-lg bg-accent/10 px-3 py-2 text-sm text-accent">{state.message}</p>;
  return null;
}
