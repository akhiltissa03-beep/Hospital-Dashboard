"use client";

import { Mail, Menu, Phone, ShieldCheck, UserPlus, X, LogIn } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_PHONE_DISPLAY } from "@/lib/company";
import type { Place } from "@/lib/nagpurAreas";
import DistrictPicker from "../dashboard/DistrictPicker";
import HeaderMenu from "../dashboard/HeaderMenu";
import { useI18n } from "../I18nProvider";

/** Phone header: logo, LIVE badge, district, Settings and Menu buttons, and the one-line promise. */
export default function MobileHeader({
  offline,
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
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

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

  const row = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 px-4 pb-3.5 pt-3 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        {/* Logo + district */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-teal-600 text-white shadow-md shadow-teal-600/20">
            <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-current">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-extrabold leading-none tracking-tight text-slate-900">LifeLine</h1>
              <span
                className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                  offline
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-teal-200 bg-teal-50 text-teal-700"
                }`}
              >
                {offline ? t("offline") : t("live")}
              </span>
            </div>
            <div className="mt-0.5">
              <DistrictPicker tag place={place} onPick={onPickPlace} onUseMyLocation={onUseMyLocation} />
            </div>
          </div>
        </div>

        {/* Settings + Menu */}
        <div className="flex shrink-0 items-center gap-1.5">
          <HeaderMenu offline={offline} />

          <div ref={root} className="relative">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={t("menu")}
              aria-haspopup="menu"
              aria-expanded={open}
              className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
            >
              {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
            </button>

            {open && (
              <div
                role="menu"
                className="absolute end-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] space-y-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
              >
                <Link href="/hospital/register" className={row}>
                  <UserPlus aria-hidden className="size-[18px] shrink-0 text-teal-600" />
                  {t("registerHospital")}
                </Link>
                <Link href="/hospital/login" className={row}>
                  <LogIn aria-hidden className="size-[18px] shrink-0 text-teal-600" />
                  {t("hospitalLogin")}
                </Link>
                <Link href="/terms" className={row}>
                  <ShieldCheck aria-hidden className="size-[18px] shrink-0 text-teal-600" />
                  {t("terms")}
                </Link>
                {(SUPPORT_PHONE || SUPPORT_EMAIL) && (
                  <div className="border-t border-slate-100 pt-1">
                    <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {t("contactUs")}
                    </p>
                    {SUPPORT_PHONE && (
                      <a href={`tel:${SUPPORT_PHONE}`} className={row}>
                        <Phone aria-hidden className="size-[18px] shrink-0 text-teal-600" />
                        <span dir="ltr">{SUPPORT_PHONE_DISPLAY}</span>
                      </a>
                    )}
                    {SUPPORT_EMAIL && (
                      <a href={`mailto:${SUPPORT_EMAIL}`} className={`${row} break-all`}>
                        <Mail aria-hidden className="size-[18px] shrink-0 text-teal-600" />
                        {SUPPORT_EMAIL}
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-2.5 border-t border-slate-100 pt-2">
        <p className="text-xs font-semibold leading-snug tracking-tight text-slate-700">{t("headline")}</p>
      </div>
    </header>
  );
}
