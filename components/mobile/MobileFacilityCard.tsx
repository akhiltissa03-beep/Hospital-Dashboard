"use client";

import { BadgeCheck, ChevronRight, MapPin, ShieldQuestion, Navigation, Phone, TriangleAlert } from "lucide-react";
import { mapsDirectionsUrl } from "@/lib/links";
import { timeAgo } from "@/lib/geo";
import type { FacilityResult, InventoryItem, Status } from "@/lib/types";
import { useI18n } from "../I18nProvider";
import { RESOURCE_KEY, STATUS_KEY, TYPE_KEY, bestStatus } from "../status";
import { RESOURCE_DOT } from "./MobileSections";

const RANK: Record<Status, number> = { AVAILABLE: 0, LOW: 1, FULL: 2, UNKNOWN: 3 };

const PILL: Record<Status, string> = {
  AVAILABLE: "border-emerald-200 bg-emerald-50 text-emerald-700 font-bold",
  LOW: "border-amber-200 bg-amber-50 text-amber-800 font-bold",
  FULL: "border-rose-200 bg-rose-50 text-rose-700 font-bold",
  UNKNOWN: "border-slate-200 bg-slate-100 text-slate-600 font-semibold",
};
const PILL_DOT: Record<Status, string> = {
  AVAILABLE: "bg-emerald-500",
  LOW: "bg-amber-500",
  FULL: "bg-rose-500",
  UNKNOWN: "bg-slate-400",
};
const BAR: Record<Status, string> = {
  AVAILABLE: "bg-teal-600",
  LOW: "bg-amber-500",
  FULL: "bg-rose-500",
  UNKNOWN: "bg-slate-400",
};

const CARD_SHADOW = "shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05),0_2px_6px_-1px_rgba(15,23,42,0.03)]";

export default function MobileFacilityCard({
  facility: f,
  now,
  origin,
}: {
  facility: FacilityResult;
  now: number;
  origin?: { lat: number; lng: number } | null;
}) {
  const { t } = useI18n();
  const best = bestStatus(f);

  const navUrl = mapsDirectionsUrl({ destination: `${f.name}, ${f.address}`, origin, driving: true });

  const items = [...f.inventory].sort((a, b) => RANK[a.status] - RANK[b.status] || b.available - a.available);
  const stale = items.filter((i) => i.status === "UNKNOWN");
  const oldest = stale.reduce<string | null>(
    (acc, i) => (!acc || new Date(i.lastUpdatedAt) < new Date(acc) ? i.lastUpdatedAt : acc),
    null,
  );

  // With an odd number of resources, the last one spans the full width (as in the design)
  const spanLast = items.length % 2 === 1 && items.length > 1;

  return (
    <article
      className={`rounded-2xl border bg-white p-4 transition-all ${CARD_SHADOW} ${
        best === "AVAILABLE" ? "border-teal-200/90 hover:border-teal-400" : "border-slate-200/90 hover:border-slate-300"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
            {t(TYPE_KEY[f.type])}
          </span>
          <h2 className="mt-1 text-base font-bold leading-snug text-slate-900">{f.name}</h2>
        </div>
        <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs ${PILL[best]}`}>
          <span className={`me-1.5 size-1.5 rounded-full ${PILL_DOT[best]} ${best === "AVAILABLE" ? "animate-ping" : ""}`} />
          {t(STATUS_KEY[best])}
        </span>
      </div>

      {/* Address and distance */}
      <p className="mt-2 flex items-start text-xs leading-relaxed text-slate-500">
        <MapPin aria-hidden className="me-1.5 mt-0.5 size-3.5 shrink-0 text-slate-400" />
        <span>
          {f.address}
          {f.distanceKm !== null && (
            <b className="ms-1.5 font-bold text-teal-700">· {t("kmAway", { n: f.distanceKm.toFixed(1) })}</b>
          )}
        </span>
      </p>

      {/* Verification status */}
      <span
        className={`mt-2.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
          f.verified ? "bg-sky-50 text-sky-700" : "bg-slate-100 text-slate-500"
        }`}
      >
        {f.verified ? <BadgeCheck aria-hidden className="size-3.5" /> : <ShieldQuestion aria-hidden className="size-3.5" />}
        {f.verified ? t("verified") : t("notVerified")}
      </span>

      {/* Stale-data note */}
      {stale.length > 0 && oldest && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-800">
          <TriangleAlert aria-hidden className="size-4 shrink-0 text-amber-600" />
          <span className="font-medium">{t("staleShort", { t: timeAgo(oldest, now, t) })}</span>
        </div>
      )}

      {/* Resources */}
      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
        {items.map((i, idx) => {
          const last = spanLast && idx === items.length - 1;
          return <Tile key={i.resourceType + (i.subType ?? "")} i={i} last={last} now={now} />;
        })}
      </div>

      {/* Actions */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <a
          href={`tel:${f.phone}`}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-teal-700/20 transition-all hover:bg-teal-700 active:scale-[0.98]"
        >
          <Phone aria-hidden className="size-4 fill-current" />
          <span>{t("callNow")}</span>
        </a>
        <a
          href={navUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-800 transition-all hover:bg-slate-50 active:scale-[0.98]"
        >
          <Navigation aria-hidden className="size-4 text-slate-600" />
          <span>{t("navigate")}</span>
        </a>
      </div>

      {/* Alternative number */}
      {f.altPhone && (
        <div className="mt-3 border-t border-slate-100 pt-2.5">
          <a
            href={`tel:${f.altPhone}`}
            className="flex items-center justify-between rounded-xl bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-slate-100"
          >
            <div className="flex items-center gap-2 text-xs">
              <Phone aria-hidden className="size-3.5 text-teal-600" />
              <span className="font-medium text-slate-500">{t("alternative")}:</span>
              <span dir="ltr" className="font-bold tracking-tight text-slate-800">
                {f.altPhone}
              </span>
            </div>
            <ChevronRight aria-hidden className="size-4 text-slate-400" />
          </a>
        </div>
      )}
    </article>
  );
}

function Tile({ i, last, now }: { i: InventoryItem; last: boolean; now: number }) {
  const { t } = useI18n();
  const stale = i.status === "UNKNOWN";
  const pct = i.total ? Math.round((i.available / i.total) * 100) : 0;
  const bar = (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
      <div
        className={`h-1.5 rounded-full ${BAR[i.status]}`}
        style={{ width: `${Math.max(pct, i.available > 0 ? 4 : 0)}%` }}
      />
    </div>
  );
  const name = (
    <span className="flex items-center text-xs font-semibold text-slate-700">
      <span className={`me-1.5 size-1.5 rounded-full ${RESOURCE_DOT[i.resourceType]}`} />
      {t(RESOURCE_KEY[i.resourceType])}
      {i.subType && <b className="ms-1 text-teal-700">{i.subType}</b>}
    </span>
  );
  const count = (
    <div className="flex items-baseline gap-1">
      <span className={`text-lg font-extrabold ${stale ? "text-slate-800" : "text-slate-900"}`}>{i.available}</span>
      <span className="text-xs font-semibold text-slate-500">{t("outOf", { n: i.total })}</span>
    </div>
  );
  const note = stale ? (
    <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px]">
      <span className="truncate text-slate-400">{timeAgo(i.lastUpdatedAt, now, t)}</span>
      <span className="shrink-0 font-bold text-amber-700">{t("callToConfirm")}</span>
    </div>
  ) : (
    <p className="mt-1 text-[10px] font-medium text-slate-400">{t("updated", { t: timeAgo(i.lastUpdatedAt, now, t) })}</p>
  );

  if (last) {
    return (
      <div className="col-span-2 flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-2.5">
        <div>
          {name}
          <div className="mt-0.5">{count}</div>
        </div>
        <div className="w-1/2">
          {bar}
          {stale ? (
            <p className="mt-1 text-end text-[10px] font-bold text-amber-700">{t("callToConfirm")}</p>
          ) : (
            <p className="mt-1 text-end text-[10px] font-medium text-slate-400">
              {t("updated", { t: timeAgo(i.lastUpdatedAt, now, t) })}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 rounded-xl border border-slate-200/80 bg-slate-50 p-2.5">
      {name}
      <div className="mt-1">{count}</div>
      <div className="mt-1.5">{bar}</div>
      {note}
    </div>
  );
}
