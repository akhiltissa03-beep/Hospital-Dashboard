"use client";

import { useEffect, useRef } from "react";
import { LANGUAGES, type Lang } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";

/**
 * First-visit popup: choose a language and whether to sort hospitals by distance.
 * It is optional: closing it (✕, "Not now", Escape or a click outside) lets the visitor
 * explore straight away, and both choices stay available in the page header / toolbar.
 */
export default function LocationPrompt({
  onAllow,
  onSkip,
}: {
  onAllow: () => void;
  onSkip: () => void;
}) {
  const { lang, setLang, t } = useI18n();
  const primary = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    primary.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onSkip();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSkip]);

  return (
    <div
      className="fade-up fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onSkip}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="loc-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-white/[0.14] dark:bg-[#18222f]"
      >
        <button
          type="button"
          onClick={onSkip}
          aria-label={t("notNow")}
          className="absolute end-3 top-3 grid size-9 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 dark:hover:bg-white/10"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden className="size-5">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>

        {/* Language */}
        <label className="mx-auto mt-1 flex w-[calc(100%-3rem)] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold dark:border-white/[0.14] dark:bg-white/5">
          <span aria-hidden>🌐</span>
          <span className="sr-only">{t("language")}</span>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            className="w-full cursor-pointer bg-transparent outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="text-slate-900">
                {l.name}
              </option>
            ))}
          </select>
        </label>

        {/* Location */}
        <div className="mx-auto mt-5 grid size-16 place-items-center rounded-full bg-teal-100 text-teal-600 dark:bg-teal-500/15">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-8">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
          </svg>
        </div>
        <h2 id="loc-title" className="mt-3 text-xl font-bold">
          {t("popupTitle")}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t("popupBody")}</p>

        <button
          ref={primary}
          type="button"
          onClick={onAllow}
          className="mt-5 w-full rounded-xl bg-teal-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700 active:scale-[0.98]"
        >
          {t("useCurrentLocation")}
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="mt-2 w-full rounded-xl py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 dark:hover:bg-white/10"
        >
          {t("notNow")}
        </button>
      </div>
    </div>
  );
}
