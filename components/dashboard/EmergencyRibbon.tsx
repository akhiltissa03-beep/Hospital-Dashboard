"use client";

import { PhoneCall } from "lucide-react";
import type { MessageKey } from "@/lib/i18n";
import { HELPLINES } from "@/lib/types";
import { useI18n } from "../I18nProvider";

const ITEMS: Record<string, { key: MessageKey; num: string; hover: string; display: string }> = {
  "108": { key: "helpAmbulance", num: "text-teal-400", hover: "hover:bg-teal-900/40 hover:border-teal-500/50", display: "108" },
  "112": { key: "helpEmergency", num: "text-rose-400", hover: "hover:bg-rose-900/40 hover:border-rose-500/50", display: "112" },
  "1800116117": { key: "helpPoison", num: "text-amber-300", hover: "hover:bg-amber-900/40 hover:border-amber-500/50", display: "1800 116 117" },
  "104": { key: "helpBlood", num: "text-red-400", hover: "hover:bg-red-900/40 hover:border-red-500/50", display: "104" },
};

/** Dark ribbon with the four toll-free emergency numbers. */
export default function EmergencyRibbon() {
  const { t } = useI18n();
  return (
    <section
      aria-label={t("emergencyDial")}
      className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-3.5 text-white shadow-sm"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap text-xs font-bold uppercase tracking-wide text-amber-300">
            <PhoneCall aria-hidden className="size-4 shrink-0" />
            <span>{t("emergencyDial")}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:flex-1">
            {HELPLINES.map((h) => {
              const it = ITEMS[h.number];
              return (
                <a
                  key={h.number}
                  href={`tel:${h.number}`}
                  className={`group flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 transition ${it.hover}`}
                >
                  <span className="whitespace-nowrap text-xs font-medium text-slate-300 group-hover:text-white">{t(it.key)}</span>
                  <span
                    dir="ltr"
                    className={`whitespace-nowrap font-mono font-black tracking-wide ${it.num} ${h.number.length > 4 ? "text-xs" : "text-sm"}`}
                  >
                    {it.display}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
