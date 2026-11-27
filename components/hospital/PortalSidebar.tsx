"use client";

import { BadgeCheck, Building2, ClipboardList, ExternalLink, HeartPulse, LayoutDashboard, LogOut, Stethoscope, UsersRound } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export type Page = "dashboard" | "doctors" | "employees" | "patients" | "profile";

export const PAGES: { key: Page; label: string; short: string; icon: ReactNode; hint: string }[] = [
  { key: "dashboard", label: "Dashboard", short: "Home", icon: <LayoutDashboard aria-hidden className="size-5" />, hint: "Beds, blood and equipment" },
  { key: "doctors", label: "Doctors", short: "Doctors", icon: <Stethoscope aria-hidden className="size-5" />, hint: "Details and daily timing" },
  { key: "employees", label: "Employees", short: "Staff", icon: <UsersRound aria-hidden className="size-5" />, hint: "Nurses, technicians, admin" },
  { key: "patients", label: "Patients", short: "Patients", icon: <ClipboardList aria-hidden className="size-5" />, hint: "Register and allot services" },
  { key: "profile", label: "Hospital details", short: "Details", icon: <Building2 aria-hidden className="size-5" />, hint: "Address, phone, registration" },
];

/** Left navigator (desktop). On phones the same pages appear in the bottom bar below. */
export default function PortalSidebar({
  page,
  onPage,
  name,
  verified,
  onLogout,
}: {
  page: Page;
  onPage: (p: Page) => void;
  name: string;
  verified: boolean;
  onLogout: () => void;
}) {
  return (
    <aside className="hidden lg:block">
      <nav
        aria-label="Hospital portal"
        className="fade-up sticky top-28 flex max-h-[calc(100vh-8rem)] flex-col overflow-y-auto rounded-3xl border border-slate-200/80 bg-white/90 p-3 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#18222f]/90"
      >
        {/* Who is logged in */}
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-500 p-3 text-white shadow-md shadow-teal-600/20 dark:from-teal-800 dark:to-emerald-700">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/20">
            <HeartPulse aria-hidden className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold leading-tight" title={name}>
              {name}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-50">
              {verified ? (
                <>
                  <BadgeCheck aria-hidden className="size-3.5" /> Verified
                </>
              ) : (
                "Not verified yet"
              )}
            </p>
          </div>
        </div>

        <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Menu</p>
        <ul className="space-y-1">
          {PAGES.map((p) => {
            const active = page === p.key;
            return (
              <li key={p.key}>
                <button
                  onClick={() => onPage(p.key)}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-all duration-200 ${
                    active
                      ? "bg-teal-50 text-teal-800 shadow-sm dark:bg-teal-500/15 dark:text-teal-200"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute start-0 top-1/2 w-1 -translate-y-1/2 rounded-full bg-teal-600 transition-all duration-300 ${
                      active ? "h-6 opacity-100" : "h-0 opacity-0"
                    }`}
                  />
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-lg transition-all duration-200 ${
                      active
                        ? "bg-teal-600 text-white shadow-md shadow-teal-600/30"
                        : "bg-slate-100 text-slate-500 group-hover:bg-teal-50 group-hover:text-teal-700 dark:bg-white/10 dark:group-hover:bg-white/15"
                    }`}
                  >
                    {p.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-tight">{p.label}</span>
                    <span className="block truncate text-[11px] font-medium text-slate-400">{p.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 dark:border-white/10">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5"
          >
            <ExternalLink aria-hidden className="size-[18px] text-slate-400" /> Public dashboard
          </Link>
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-500/10"
          >
            <LogOut aria-hidden className="size-[18px]" /> Log out
          </button>
        </div>
      </nav>
    </aside>
  );
}

/** The same pages as a bottom bar on phones and tablets. */
export function PortalBottomNav({ page, onPage }: { page: Page; onPage: (p: Page) => void }) {
  return (
    <nav
      aria-label="Hospital portal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.25)] backdrop-blur lg:hidden dark:border-white/10 dark:bg-[#18222f]/95"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {PAGES.map((p) => {
          const active = page === p.key;
          return (
            <li key={p.key}>
              <button
                onClick={() => onPage(p.key)}
                aria-current={active ? "page" : undefined}
                className={`relative flex w-full flex-col items-center gap-0.5 py-2.5 text-[10px] font-bold transition-colors ${
                  active ? "text-teal-700 dark:text-teal-300" : "text-slate-500"
                }`}
              >
                <span
                  aria-hidden
                  className={`absolute top-0 h-0.5 rounded-full bg-teal-600 transition-all duration-300 ${active ? "w-8 opacity-100" : "w-0 opacity-0"}`}
                />
                <span className={`transition-transform duration-200 ${active ? "-translate-y-0.5 scale-110" : ""}`}>{p.icon}</span>
                {p.short}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
