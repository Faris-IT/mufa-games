"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login } from "@/features/auth/actions";
import { Field, Message, Submit } from "@/components/ui/Form";

export default function LoginPage() {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <h1 className="text-xl font-bold">Masuk</h1>
      <Message state={state} />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <Submit>Masuk</Submit>
      <p className="text-center text-sm text-muted">
        <Link href="/reset-password" className="hover:text-text">Lupa password?</Link> ·{" "}
        <Link href="/register" className="hover:text-text">Daftar</Link>
      </p>
    </form>
  );
}
