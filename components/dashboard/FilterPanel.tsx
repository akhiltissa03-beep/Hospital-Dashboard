"use client";

import { Check, List, Map as MapIcon, Navigation, SlidersHorizontal } from "lucide-react";
import { BLOOD_GROUPS, RESOURCES, type ResourceType } from "@/lib/types";
import { useI18n } from "../I18nProvider";
import { RESOURCE_KEY } from "../status";
import ResourceGlyph from "./ResourceGlyph";

export type View = "list" | "map";

interface Props {
  type: ResourceType | "ALL";
  setType: (t: ResourceType | "ALL") => void;
  group: string;
  setGroup: (g: string) => void;
  onlyAvailable: boolean;
  setOnlyAvailable: (v: boolean) => void;
  view: View;
  setView: (v: View) => void;
  onNearMe: () => void;
  geoMsg: string;
}

/** Resource filter tabs, blood group picker, Near me, availability switch and list/map toggle. */
export default function FilterPanel(p: Props) {
  const { t } = useI18n();
  const types = Object.keys(RESOURCES) as ResourceType[];

  return (
    <section aria-label={t("filterResources")} className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <SlidersHorizontal aria-hidden className="size-4 text-teal-600" />
            {t("filterResources")}
          </h2>
          <span className="text-xs font-medium text-slate-500">{t("filterHint")}</span>
        </div>

        {/* Resource tabs */}
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={t("filterResources")}>
          <button
            role="tab"
            aria-selected={p.type === "ALL"}
            onClick={() => {
              p.setType("ALL");
              p.setGroup("");
            }}
            className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              p.type === "ALL"
                ? "bg-teal-700 text-white shadow-xs hover:bg-teal-800"
                : "border border-transparent bg-slate-100 text-slate-700 hover:border-slate-300 hover:bg-slate-200"
            }`}
          >
            {p.type === "ALL" && <Check aria-hidden className="size-4" />}
            <span>{t("allResources")}</span>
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
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "border-teal-700 bg-teal-700 text-white shadow-xs hover:bg-teal-800"
                    : "border-transparent bg-slate-100 text-slate-700 hover:border-slate-300 hover:bg-slate-200"
                }`}
              >
                {active ? <Check aria-hidden className="size-4" /> : <ResourceGlyph type={r} />}
                <span>{t(RESOURCE_KEY[r])}</span>
              </button>
            );
          })}
        </div>

        {/* Blood group picker (only for Blood) */}
        {p.type === "BLOOD" && (
          <div className="flex flex-wrap gap-1.5" aria-label={t("bloodGroup")}>
            {["", ...BLOOD_GROUPS].map((g) => (
              <button
                key={g || "any"}
                onClick={() => p.setGroup(g)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-bold transition ${
                  p.group === g
                    ? "bg-teal-700 text-white"
                    : "bg-teal-50 text-teal-800 hover:bg-teal-100"
                }`}
              >
                {g || t("anyGroup")}
              </button>
            ))}
          </div>
        )}

        {/* Quick toggles */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-200 pt-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={p.onNearMe}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Navigation aria-hidden className="size-4 text-rose-500" />
              <span>{t("nearMe")}</span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={p.onlyAvailable}
              onClick={() => p.setOnlyAvailable(!p.onlyAvailable)}
              className="inline-flex cursor-pointer select-none items-center gap-3 text-start"
            >
              <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  p.onlyAvailable ? "bg-teal-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-[2px] size-5 rounded-full border border-slate-300 bg-white transition-all ${
                    p.onlyAvailable ? "start-[22px] border-white" : "start-[2px]"
                  }`}
                />
              </span>
              <span className="text-sm font-semibold text-slate-800">{t("onlyAvail")}</span>
            </button>

            {p.geoMsg && <span className="text-xs font-medium text-slate-500">{p.geoMsg}</span>}
          </div>

          <div
            role="group"
            aria-label="View"
            className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-100 p-1 sm:self-auto"
          >
            {(["list", "map"] as const).map((v) => {
              const active = p.view === v;
              const Icon = v === "list" ? List : MapIcon;
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={active}
                  onClick={() => p.setView(v)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs transition ${
                    active
                      ? "bg-white font-bold text-slate-900 shadow-xs"
                      : "font-semibold text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon aria-hidden className={`size-4 ${active ? "text-teal-600" : "text-slate-500"}`} />
                  <span>{t(v === "list" ? "list" : "map")}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
