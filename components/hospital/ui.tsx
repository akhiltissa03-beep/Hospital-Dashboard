import { Cross } from "lucide-react";
import ThemeToggle from "../ThemeToggle";
import Link from "next/link";
import type { ReactNode } from "react";

export const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-white/15 dark:bg-[#18222f]";

export const primaryBtn =
  "rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 active:scale-[0.98] disabled:opacity-60";

export const ghostBtn =
  "rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-100 active:scale-[0.98] dark:border-white/15 dark:hover:bg-white/10";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function PortalHeader({ right }: { right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        <Link href="/hospital" className="group flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-600 text-white shadow-md transition group-hover:bg-teal-700 sm:size-11">
            <Cross className="size-6" strokeWidth={2.5} aria-hidden />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">LifeLine</span>
              <span className="hidden rounded-md border border-teal-200/70 bg-teal-50 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-teal-700 sm:inline">
                Hospital Portal
              </span>
            </span>
            <span className="hidden text-xs font-medium text-slate-500 sm:block">Update your availability</span>
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-100 sm:px-4"
          >
            Public dashboard
          </Link>
          <ThemeToggle />
          {right}
        </div>
      </div>
    </header>
  );
}
