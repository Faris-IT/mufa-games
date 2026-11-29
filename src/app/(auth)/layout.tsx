export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-sm rounded-2xl border border-border bg-surface p-6">{children}</div>;
}
