"use client";

import { Activity, Building2, RefreshCw, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../I18nProvider";

export interface MetricValues {
  facilities: number;
  available: number;
  low: number;
  stale: number;
}

function Card({
  title,
  icon,
  value,
  valueCls,
  pill,
  iconBox,
  border,
  onIconClick,
  iconLabel,
}: {
  title: string;
  icon: ReactNode;
  value: ReactNode;
  valueCls: string;
  pill?: ReactNode;
  iconBox: string;
  border: string;
  onIconClick?: () => void;
  iconLabel?: string;
}) {
  return (
    <div className={`rounded-2xl border bg-white p-4 shadow-xs transition sm:p-5 ${border}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-600 sm:text-sm">{title}</p>
        {onIconClick ? (
          <button
            type="button"
            onClick={onIconClick}
            aria-label={iconLabel}
            title={iconLabel}
            className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg transition hover:brightness-95 active:scale-95 ${iconBox}`}
          >
            {icon}
          </button>
        ) : (
          <div className={`grid size-9 shrink-0 place-items-center rounded-lg ${iconBox}`}>{icon}</div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className={`font-mono text-3xl font-extrabold ${valueCls}`}>{value}</span>
        {pill}
      </div>
    </div>
  );
}

/** Four summary cards: facilities, available, few left, needs verification. */
export default function Metrics({
  m,
  offline,
  pollSeconds,
  onRefresh,
  refreshing,
}: {
  m: MetricValues;
  offline: boolean;
  pollSeconds: number;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const { t } = useI18n();
  return (
    <section aria-label="Summary" className="mb-8">
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        <Card
          title={t("monitoredFacilities")}
          icon={<Building2 aria-hidden className="size-5" />}
          value={m.facilities}
          valueCls="text-slate-900"
          iconBox="bg-slate-100 text-slate-700"
          border="border-slate-200 hover:border-slate-300"
          pill={<span className="text-xs font-semibold text-slate-500">{t("registeredHere")}</span>}
        />
        <Card
          title={t("availableUnits")}
          icon={<Activity aria-hidden className="size-5" />}
          value={m.available}
          valueCls="text-emerald-700"
          iconBox="bg-emerald-50 text-emerald-700"
          border="border-emerald-200/80 hover:border-emerald-300"
          pill={
            <span className="rounded-full bg-emerald-100/70 px-2 py-0.5 text-xs font-bold text-emerald-800">
              {t("readyToAdmit")}
            </span>
          }
        />
        <Card
          title={t("criticalFewLeft")}
          icon={<TriangleAlert aria-hidden className="size-5" />}
          value={m.low}
          valueCls="text-amber-700"
          iconBox="bg-amber-50 text-amber-700"
          border="border-amber-200/80 hover:border-amber-300"
        />
        <Card
          title={t("dataSync")}
          icon={<RefreshCw aria-hidden className={`size-5 ${refreshing ? "animate-spin" : ""}`} />}
          onIconClick={onRefresh}
          iconLabel={t("refreshNow")}
          value={`${pollSeconds}s`}
          valueCls="text-slate-900"
          iconBox="bg-teal-50 text-teal-700"
          border="border-slate-200 hover:border-slate-300"
          pill={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
              <span className="pulse-dot size-1.5 rounded-full bg-emerald-500" />
              {offline ? t("offline") : t("feedOnline")}
            </span>
          }
        />
      </div>
    </section>
  );
}
