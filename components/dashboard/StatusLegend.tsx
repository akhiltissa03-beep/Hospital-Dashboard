"use client";

import { RefreshCw } from "lucide-react";
import { useI18n } from "../I18nProvider";

const DOTS = [
  { cls: "bg-emerald-500", key: "available" },
  { cls: "bg-amber-500", key: "fewLeft" },
  { cls: "bg-rose-500", key: "fullBusy" },
  { cls: "bg-slate-400", key: "notUpdated" },
] as const;

/** Colour legend plus the last-refresh time. */
export default function StatusLegend({
  fetchedAt,
  offline,
  pollSeconds,
}: {
  fetchedAt: string;
  offline: boolean;
  pollSeconds: number;
}) {
  const { t } = useI18n();
  return (
    <div className="mb-6 flex flex-col justify-between gap-3 px-1 text-sm sm:flex-row sm:items-center">
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
        <span className="font-bold text-slate-800">{t("statusGuide")}</span>
        {DOTS.map((d) => (
          <span key={d.key} className="inline-flex items-center gap-1.5">
            <span className={`size-2.5 rounded-full ${d.cls}`} />
            {t(d.key)}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        <RefreshCw aria-hidden className="size-3.5 text-teal-600" />
        <span>
          {offline ? `${t("offlineLast")} ` : `${t("refreshed")}: `}
          <strong className="text-slate-800">
            <time dateTime={fetchedAt} suppressHydrationWarning>
              {new Date(fetchedAt).toLocaleTimeString()}
            </time>
          </strong>{" "}
          ({t("autoSync", { n: pollSeconds })})
        </span>
      </div>
    </div>
  );
}
