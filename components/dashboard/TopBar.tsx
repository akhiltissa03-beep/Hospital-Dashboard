"use client";

import { Headset, Plus } from "lucide-react";
import { DISTRICT_HELPDESK } from "@/lib/company";
import type { Place } from "@/lib/nagpurAreas";
import { useI18n } from "../I18nProvider";
import DistrictPicker from "./DistrictPicker";
import HeaderMenu from "./HeaderMenu";

/** Sticky white header: brand, district, live-sync state, language and the district helpdesk. */
export default function TopBar({
  place,
  onPickPlace,
  onUseMyLocation,
}: {
  offline: boolean;
  place: Place | null;
  onPickPlace: (p: Place | null) => void;
  onUseMyLocation: () => void;
}) {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3 sm:h-20">
          {/* Left: brand + district */}
          <div className="flex min-w-0 items-center">
            <a href="#" aria-label="LifeLine home" className="group flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-600 text-white shadow-md transition group-hover:bg-teal-700 sm:size-11">
                <Plus className="size-6" strokeWidth={2.5} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">LifeLine</span>
                  <span className="hidden rounded-md border border-teal-200/70 bg-teal-50 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-teal-700 sm:inline">
                    {t("portalBadge")}
                  </span>
                </span>
                <span className="hidden truncate text-xs font-medium text-slate-500 sm:block">{t("portalTag")}</span>
              </span>
            </a>

            <div className="ms-6 hidden items-center border-s border-slate-200 ps-6 md:flex">
              <DistrictPicker place={place} onPick={onPickPlace} onUseMyLocation={onUseMyLocation} />
            </div>
          </div>

          {/* Right: one Settings menu (status, language, dark mode, helpdesk) */}
          <div className="flex items-center gap-3">
            <a
              href={`tel:${DISTRICT_HELPDESK}`}
              className="hidden items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-100 sm:inline-flex"
            >
              <Headset aria-hidden className="size-[18px]" />
              <span>{t("districtHelpdesk")}</span>
              <strong dir="ltr" className="tabular-nums">{DISTRICT_HELPDESK}</strong>
            </a>
            <HeaderMenu />
          </div>
        </div>
      </div>
      <div className="border-t border-slate-100 px-4 py-2 md:hidden">
        <DistrictPicker place={place} onPick={onPickPlace} onUseMyLocation={onUseMyLocation} />
      </div>
    </header>
  );
}
