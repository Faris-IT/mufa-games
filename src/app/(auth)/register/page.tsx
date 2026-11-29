"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/features/auth/actions";
import { Field, Message, Submit } from "@/components/ui/Form";

export default function RegisterPage() {
  const [state, action] = useActionState(register, undefined);
  return (
    <form action={action} className="space-y-4">
      <h1 className="text-xl font-bold">Daftar</h1>
      <Message state={state} />
      <Field label="Username" name="username" autoComplete="username" required maxLength={20} hint="3–20 karakter: huruf, angka, atau _" />
      <Field label="Nama tampilan (opsional)" name="display_name" maxLength={40} />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="new-password" required hint="Minimal 8 karakter" />
      <Submit>Buat akun</Submit>
      <p className="text-center text-sm text-muted">
        Sudah punya akun? <Link href="/login" className="hover:text-text">Masuk</Link>
      </p>
    </form>
  );
}
