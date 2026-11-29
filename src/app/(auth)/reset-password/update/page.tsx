"use client";

import { useActionState } from "react";
import { updatePassword } from "@/features/auth/actions";
import { Field, Message, Submit } from "@/components/ui/Form";

export default function UpdatePasswordPage() {
  const [state, action] = useActionState(updatePassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <h1 className="text-xl font-bold">Password baru</h1>
      <Message state={state} />
      <Field label="Password baru" name="password" type="password" autoComplete="new-password" required />
      <Field label="Ulangi password" name="confirm" type="password" autoComplete="new-password" required />
      <Submit>Simpan password</Submit>
    </form>
  );
}
