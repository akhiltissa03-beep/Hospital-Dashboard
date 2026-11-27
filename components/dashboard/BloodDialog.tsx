"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { timeAgo } from "@/lib/geo";
import type { InventoryItem, Status } from "@/lib/types";
import { useI18n } from "../I18nProvider";

const BAR: Record<Status, string> = {
  AVAILABLE: "bg-emerald-500",
  LOW: "bg-amber-500",
  FULL: "bg-rose-500",
  UNKNOWN: "bg-slate-400",
};

/** Popup with every blood group of one hospital: units available out of the total. */
export default function BloodDialog({
  name,
  items,
  now,
  onClose,
}: {
  name: string;
  items: InventoryItem[];
  now: number;
  onClose: () => void;
}) {
  const { t } = useI18n();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const newest = items.reduce<string | null>((a, i) => (!a || i.lastUpdatedAt > a ? i.lastUpdatedAt : a), null);

  return createPortal(
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/60 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("blood")}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold text-slate-900">{t("blood")}</h3>
            <p className="truncate text-xs font-medium text-slate-500">{name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {items.map((i) => {
            const pct = i.total ? Math.round((i.available / i.total) * 100) : 0;
            return (
              <div key={i.subType} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <span className="text-sm font-extrabold text-teal-700">{i.subType}</span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-lg font-black text-slate-900">{i.available}</span>
                  <span className="text-xs font-semibold text-slate-400">{t("outOf", { n: i.total })}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${BAR[i.status]}`}
                    style={{ width: `${Math.max(pct, i.available > 0 ? 4 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {newest && (
          <p className="mt-3 text-center text-xs font-medium text-slate-400">
            {t("updated", { t: timeAgo(newest, now, t) })}
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}
