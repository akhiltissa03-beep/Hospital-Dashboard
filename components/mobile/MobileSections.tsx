"use client";

import { Heart, Phone, ShieldCheck, FlaskConical, List, Map as MapIcon } from "lucide-react";
import { BLOOD_GROUPS, RESOURCES, type ResourceType } from "@/lib/types";
import { useI18n } from "../I18nProvider";
import { RESOURCE_KEY } from "../status";
import type { View } from "../dashboard/FilterPanel";

const CARD_SHADOW = "shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05),0_2px_6px_-1px_rgba(15,23,42,0.03)]";

/** Dot colour per resource, as in the phone design. */
export const RESOURCE_DOT: Record<ResourceType, string> = {
  ICU_BED: "bg-blue-500",
  HDU_BED: "bg-indigo-500",
  GENERAL_BED: "bg-emerald-500",
  OXYGEN_BED: "bg-cyan-500",
  VENTILATOR: "bg-purple-500",
  BLOOD: "bg-rose-500",
  ANTIVENOM: "bg-amber-500",
  DIALYSIS: "bg-teal-500",
};

/* ---------- Helplines ---------- */

const HELP = [
  { n: "108", key: "helpAmbulance", Icon: Phone, border: "border-rose-100 hover:border-rose-300", box: "bg-rose-50 text-rose-600 group-hover:bg-rose-600", num: "group-hover:text-rose-600", show: "108" },
  { n: "112", key: "helpEmergency", Icon: ShieldCheck, border: "border-slate-200/70 hover:border-teal-300", box: "bg-teal-50 text-teal-700 group-hover:bg-teal-600", num: "group-hover:text-teal-700", show: "112" },
  { n: "1800116117", key: "helpPoison", Icon: FlaskConical, border: "border-amber-100 hover:border-amber-300", box: "bg-amber-50 text-amber-700 group-hover:bg-amber-600", num: "group-hover:text-amber-700", show: "1800 116 117" },
  { n: "104", key: "helpBlood", Icon: Heart, border: "border-rose-100 hover:border-rose-300", box: "bg-rose-50 text-rose-600 group-hover:bg-rose-600", num: "group-hover:text-rose-600", show: "104" },
] as const;

export function MobileHelplines() {
  const { t } = useI18n();
  return (
    <section aria-label={t("emergencyHelplines")}>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="size-2 animate-pulse rounded-full bg-rose-500" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">{t("emergencyHelplines")}</h2>
        </div>
        <span className="text-[11px] font-medium text-slate-400">{t("tollFree")}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {HELP.map(({ n, key, Icon, border, box, num, show }) => (
          <a
            key={n}
            href={`tel:${n}`}
            className={`group flex items-center rounded-xl border bg-white p-2.5 shadow-sm transition-all active:scale-[0.98] ${border}`}
          >
            <div
              className={`me-2.5 grid size-9 shrink-0 place-items-center rounded-lg transition-colors group-hover:text-white ${box}`}
            >
              <Icon aria-hidden className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-slate-500">{t(key)}</p>
              <p
                dir="ltr"
                className={`font-extrabold leading-tight text-slate-900 ${num} ${n.length > 4 ? "text-xs tracking-tight" : "text-base"}`}
              >
                {show}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ---------- Metrics ---------- */

export function MobileMetrics({
  facilities,
  available,
  low,
  fullStale,
}: {
  facilities: number;
  available: number;
  low: number;
  fullStale: number;
}) {
  const { t } = useI18n();
  const tiles = [
    { v: facilities, label: t("facilities"), box: "border-slate-200/80 bg-white", num: "text-slate-900", lab: "font-medium text-slate-500" },
    { v: available, label: t("available"), box: "border-emerald-200/80 bg-emerald-50/70", num: "text-emerald-700", lab: "font-bold text-emerald-800" },
    { v: low, label: t("fewLeft"), box: "border-amber-200/80 bg-amber-50/70", num: "text-amber-700", lab: "font-bold text-amber-800" },
    { v: fullStale, label: t("fullStale"), box: "border-rose-200/80 bg-rose-50/70", num: "text-rose-700", lab: "font-bold text-rose-800" },
  ];
  return (
    <section aria-label="Summary">
      <div className="grid grid-cols-4 gap-2">
        {tiles.map((x) => (
          <div key={x.label} className={`rounded-xl border p-2.5 text-center ${CARD_SHADOW} ${x.box}`}>
            <div className={`text-xl font-black tracking-tight ${x.num}`}>{x.v}</div>
            <div className={`mt-0.5 truncate text-[11px] ${x.lab}`}>{x.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Filters ---------- */

export function MobileFilters(p: {
  type: ResourceType | "ALL";
  setType: (t: ResourceType | "ALL") => void;
  group: string;
  setGroup: (g: string) => void;
  onlyAvailable: boolean;
  setOnlyAvailable: (v: boolean) => void;
  view: View;
  setView: (v: View) => void;
}) {
  const { t } = useI18n();
  const types = Object.keys(RESOURCES) as ResourceType[];

  return (
    <section className="space-y-3 pt-1">
      {/* Resource chips, one scrolling row */}
      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 text-xs font-semibold" role="tablist">
        <button
          role="tab"
          aria-selected={p.type === "ALL"}
          onClick={() => {
            p.setType("ALL");
            p.setGroup("");
          }}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 transition-transform active:scale-95 ${
            p.type === "ALL" ? "bg-teal-700 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          {t("all")}
        </button>
        {types.map((r) => {
          const active = p.type === r;
          return (
            <button
              key={r}
              role="tab"
              aria-selected={active}
              onClick={() => {
                p.setType(r);
                if (r !== "BLOOD") p.setGroup("");
              }}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 transition ${
                active
                  ? "bg-teal-700 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span className={`size-2 rounded-full ${active ? "bg-white" : RESOURCE_DOT[r]}`} />
              <span>{t(RESOURCE_KEY[r])}</span>
            </button>
          );
        })}
      </div>

      {p.type === "BLOOD" && (
        <div className="flex flex-wrap gap-1.5" aria-label={t("bloodGroup")}>
          {["", ...BLOOD_GROUPS].map((g) => (
            <button
              key={g || "any"}
              onClick={() => p.setGroup(g)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                p.group === g ? "bg-teal-700 text-white" : "bg-teal-50 text-teal-800 hover:bg-teal-100"
              }`}
            >
              {g || t("anyGroup")}
            </button>
          ))}
        </div>
      )}

      {/* Available-only switch and list/map */}
      <div className="flex items-center justify-between pt-1 text-xs">
        <button
          type="button"
          role="switch"
          aria-checked={p.onlyAvailable}
          onClick={() => p.setOnlyAvailable(!p.onlyAvailable)}
          className="flex select-none items-center gap-2 text-start"
        >
          <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${p.onlyAvailable ? "bg-teal-600" : "bg-slate-300"}`}>
            <span
              className={`absolute top-[2px] size-4 rounded-full border border-slate-300 bg-white transition-all ${
                p.onlyAvailable ? "start-[18px] border-white" : "start-[2px]"
              }`}
            />
          </span>
          <span className="text-xs font-semibold text-slate-700">{t("onlyAvailShort")}</span>
        </button>

        <div className="inline-flex rounded-xl bg-slate-200/80 p-0.5" role="group">
          {(["list", "map"] as const).map((v) => {
            const active = p.view === v;
            const Icon = v === "list" ? List : MapIcon;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={active}
                onClick={() => p.setView(v)}
                className={`flex items-center gap-1 rounded-[10px] px-3 py-1.5 text-xs transition ${
                  active ? "bg-white font-bold text-slate-900 shadow-sm" : "font-medium text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon aria-hidden className={`size-3.5 ${active ? "text-teal-700" : ""}`} />
                <span>{t(v === "list" ? "list" : "map")}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Legend ---------- */

export function MobileLegend({ fetchedAt, offline }: { fetchedAt: string; offline: boolean }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-between px-1 text-[11px] font-medium text-slate-500">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center">
          <span className="me-1.5 size-2 rounded-full bg-emerald-500" />
          {t("available")}
        </span>
        <span className="inline-flex items-center">
          <span className="me-1.5 size-2 rounded-full bg-amber-500" />
          {t("fewLeft")}
        </span>
        <span className="inline-flex items-center">
          <span className="me-1.5 size-2 rounded-full bg-slate-400" />
          {t("callToConfirm")}
        </span>
      </div>
      <span className="text-slate-400">
        {offline ? "⚠️ " : ""}
        <time dateTime={fetchedAt} suppressHydrationWarning>
          {new Date(fetchedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </time>
      </span>
    </div>
  );
}
