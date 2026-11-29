"use client";

import { useActionState } from "react";
import { requestReset } from "@/features/auth/actions";
import { Field, Message, Submit } from "@/components/ui/Form";

export default function ResetPasswordPage() {
  const [state, action] = useActionState(requestReset, undefined);
  return (
    <form action={action} className="space-y-4">
      <h1 className="text-xl font-bold">Reset password</h1>
      <Message state={state} />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Submit>Kirim tautan reset</Submit>
    </form>
  );
}
