"use client";

import { Languages } from "lucide-react";
import { LANGUAGES, type Lang } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";

/** Language picker for the white header: all 20 languages, each in its own script. */
export default function LanguageSelect() {
  const { lang, setLang, t } = useI18n();
  return (
    <label className="relative inline-flex items-center rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
      <Languages aria-hidden className="pointer-events-none absolute start-3 size-4 text-slate-500" />
      <span className="sr-only">{t("language")}</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="max-w-[9rem] cursor-pointer appearance-none bg-transparent py-2 pe-3 ps-9 outline-none"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code} className="text-slate-900">
            {l.name}
          </option>
        ))}
      </select>
    </label>
  );
}
