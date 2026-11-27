"use client";

import {  Languages, Moon, Settings, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LANGUAGES, type Lang } from "@/lib/i18n";
import { useI18n } from "../I18nProvider";
import { useDarkMode } from "../ThemeToggle";

/**
 * One header button that holds the sync status, language, dark mode and the district helpdesk,
 * so the header stays clean on every screen size.
 */
export default function HeaderMenu(_props: { offline?: boolean })  {
  const { t, lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const [dark, toggleDark] = useDarkMode();
  const root = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("settings")}
        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <span className="relative">
          <Settings aria-hidden className="size-[18px] text-teal-600" />
        </span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t("settings")}
          className="absolute end-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] space-y-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
        >
          {/* Language */}
          <label className="flex items-center gap-3 rounded-xl px-3 py-2.5">
            <Languages aria-hidden className="size-[18px] shrink-0 text-slate-500" />
            <span className="sr-only">{t("language")}</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-700 outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>

          {/* Dark mode */}
          <button
            type="button"
            role="switch"
            aria-checked={dark}
            onClick={toggleDark}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {dark ? (
              <Moon aria-hidden className="size-[18px] shrink-0 text-slate-500" />
            ) : (
              <Sun aria-hidden className="size-[18px] shrink-0 text-slate-500" />
            )}
            <span className="flex-1">{t("darkMode")}</span>
            <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${dark ? "bg-teal-600" : "bg-slate-300"}`}>
              <span
                className={`absolute top-[2px] size-5 rounded-full border border-slate-300 bg-white transition-all ${
                  dark ? "start-[22px] border-white" : "start-[2px]"
                }`}
              />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
