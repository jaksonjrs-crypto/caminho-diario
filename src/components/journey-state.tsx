import type { ReactNode } from "react";

export function Loading() {
  return <p className="py-16 text-center text-muted-foreground">Carregando…</p>;
}

export function LoadError({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-2xl border border-destructive/30 bg-card p-4 text-sm">
      {message}
    </p>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-3xl border bg-card p-6 shadow-soft ${className}`}>{children}</section>;
}
