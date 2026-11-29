import type { ReactNode } from 'react';

export function ContentPage({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-400">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-semibold text-white">{title}</h1>
      <div className="mt-8 space-y-5 leading-8 text-slate-300">{children}</div>
    </main>
  );
}
