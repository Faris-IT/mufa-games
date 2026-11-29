"use client";

import { useActionState } from "react";
import { addCategory } from "@/features/admin/actions";
import { Field, Message, Submit } from "@/components/ui/Form";

export default function AddCategoryForm() {
  const [state, action] = useActionState(addCategory, undefined);
  return (
    <form action={action} className="max-w-sm space-y-3">
      <Message state={state} />
      <Field label="Nama" name="name" required maxLength={40} />
      <Field label="Slug" name="slug" required hint="Contoh: puzzle" />
      <Submit>Tambah kategori</Submit>
    </form>
  );
}
