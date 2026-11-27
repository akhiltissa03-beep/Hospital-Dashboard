import { Cross } from "lucide-react";
import type { ReactNode } from "react";
import ThemeToggle from "../ThemeToggle";

/** Header for the admin (verification team) pages. */
export default function AdminHeader({ right }: { right?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-600 text-white shadow-md sm:size-11">
            <Cross className="size-6" strokeWidth={2.5} aria-hidden />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">LifeLine</span>
              <span className="rounded-md border border-teal-200/70 bg-teal-50 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-teal-700">
                Admin
              </span>
            </span>
            <span className="hidden text-xs font-medium text-slate-500 sm:block">Registration review</span>
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {right}
        </div>
      </div>
    </header>
  );
}
