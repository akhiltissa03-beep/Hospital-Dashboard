"use client";

import { Search, X } from "lucide-react";
import { useI18n } from "../I18nProvider";

/** Search by hospital name or area. The list is filtered on the server, so it works for any number of hospitals. */
export default function SearchBox({
  value,
  onChange,
  compact = false,
}: {
  value: string;
  onChange: (v: string) => void;
  compact?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute start-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("searchHospitals")}
        aria-label={t("searchHospitals")}
        maxLength={80}
        enterKeyHint="search"
        autoComplete="off"
        className={`w-full rounded-xl border border-slate-200 bg-white ps-10 pe-10 text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 [&::-webkit-search-cancel-button]:hidden ${
          compact ? "py-2.5 text-sm" : "py-3 text-sm sm:text-base"
        }`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={t("clearSearch")}
          className="absolute end-2 top-1/2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}
