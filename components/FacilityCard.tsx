"use client";

import { BadgeCheck, ChevronRight, CircleAlert, Clock, MapPin, Navigation, Phone } from "lucide-react";
import { mapsDirectionsUrl } from "@/lib/links";
import { useState } from "react";
import BloodDialog from "./dashboard/BloodDialog";
import { DISTRICT_HELPDESK } from "@/lib/company";
import { timeAgo } from "@/lib/geo";
import type { FacilityResult, InventoryItem, Status } from "@/lib/types";
import ResourceGlyph from "./dashboard/ResourceGlyph";
import { useI18n } from "./I18nProvider";
import { RESOURCE_KEY, STATUS_KEY, TYPE_KEY, bestStatus } from "./status";

const RANK: Record<Status, number> = { AVAILABLE: 0, LOW: 1, FULL: 2, UNKNOWN: 3 };

const PILL: Record<Status, string> = {
  AVAILABLE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  LOW: "border-amber-200 bg-amber-50 text-amber-800",
  FULL: "border-rose-200 bg-rose-50 text-rose-700",
  UNKNOWN: "border-slate-200 bg-slate-100 text-slate-600",
};
const DOT: Record<Status, string> = {
  AVAILABLE: "bg-emerald-500",
  LOW: "bg-amber-500",
  FULL: "bg-rose-500",
  UNKNOWN: "bg-slate-400",
};
const WORD: Record<Status, string> = {
  AVAILABLE: "text-emerald-700",
  LOW: "text-amber-700",
  FULL: "text-rose-700",
  UNKNOWN: "text-slate-500",
};

export default function FacilityCard({
  facility: f,
  now,
  index,
  origin,
}: {
  facility: FacilityResult;
  now: number;
  index: number;
  origin?: { lat: number; lng: number } | null;
}) {
  const { t } = useI18n();
  const best = bestStatus(f);
  const navUrl = mapsDirectionsUrl({ destination: `${f.name}, ${f.address}`, origin, driving: true });

  const items = [...f.inventory].sort((a, b) => RANK[a.status] - RANK[b.status] || b.available - a.available);
  // Blood groups are combined into one tile
  const blood = items.filter((i) => i.resourceType === "BLOOD");
  const rest = items.filter((i) => i.resourceType !== "BLOOD");
  const stale = items.filter((i) => i.status === "UNKNOWN");
  const oldestStale = stale.reduce<string | null>(
    (acc, i) => (!acc || new Date(i.lastUpdatedAt) < new Date(acc) ? i.lastUpdatedAt : acc),
    null,
  );
  const newest = items.reduce<string | null>(
    (acc, i) => (!acc || new Date(i.lastUpdatedAt) > new Date(acc) ? i.lastUpdatedAt : acc),
    null,
  );
  const needsCall = best === "UNKNOWN" || best === "FULL";

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
      className="fade-up flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-teal-800">
                {t(TYPE_KEY[f.type])}
              </span>
              {f.verified && (
                <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  <BadgeCheck aria-hidden className="size-3.5" />
                  {t("verified")}
                </span>
              )}
            </div>
            <h3 className="mt-2 text-xl font-extrabold leading-snug tracking-tight text-slate-900">{f.name}</h3>
          </div>
          <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${PILL[best]}`}>
            <span className={`size-2 rounded-full ${DOT[best]}`} />
            {t(STATUS_KEY[best])}
          </span>
        </div>

        <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-slate-400" />
          <span>
            {f.address}
            {f.distanceKm !== null && (
              <b className="ms-1.5 font-bold text-teal-700">· {t("kmAway", { n: f.distanceKm.toFixed(1) })}</b>
            )}
          </span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a
            href={`tel:${f.phone}`}
            dir="ltr"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Phone aria-hidden className="size-3.5 text-teal-600" />
            {f.phone}
          </a>
          <a
            href={navUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("navigate")}: ${f.name}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Navigation aria-hidden className="size-3.5 text-teal-600" />
            {t("navigate")}
          </a>
          {newest && (
            <span className="ms-auto inline-flex items-center gap-1 text-xs font-medium text-slate-400">
              <Clock aria-hidden className="size-3.5" />
              {t("updated", { t: timeAgo(newest, now, t) })}
            </span>
          )}
        </div>
        {f.altPhone && (
          <a href={`tel:${f.altPhone}`} dir="ltr" className="mt-2 inline-block text-xs font-semibold text-slate-500 hover:text-teal-700">
            {t("alternative")}: {f.altPhone}
          </a>
        )}

        {stale.length > 0 && oldestStale && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
            <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div className="text-xs">
              <strong className="font-bold">{t("staleTitle")}</strong>
              <span className="mt-0.5 block font-medium text-amber-800">
                {t("staleBody", { t: timeAgo(oldestStale, now, t) })}
              </span>
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {rest.map((i) => (
            <Tile key={i.resourceType + (i.subType ?? "")} i={i} />
          ))}
          {blood.length > 0 && <BloodTile items={blood} name={f.name} now={now} />}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs">
        <span className={`inline-flex items-center gap-1.5 font-semibold ${f.verified ? "text-teal-700" : "text-slate-500"}`}>
          <BadgeCheck aria-hidden className="size-4" />
          {f.verified ? t("verified") : t("notVerified")}
        </span>
        <a
          href={needsCall ? `tel:${DISTRICT_HELPDESK}` : "tel:108"}
          className="font-bold text-teal-700 hover:underline"
        >
          {needsCall ? t("helpdeskCheck", { n: DISTRICT_HELPDESK }) : t("admission108")} →
        </a>
      </div>
    </article>
  );
}

function Tile({ i }: { i: InventoryItem }) {
  const { t } = useI18n();
  const stale = i.status === "UNKNOWN";
  const pct = i.total ? Math.round((i.available / i.total) * 100) : 0;
  return (
    <div className={`min-w-0 rounded-xl border p-3 ${stale ? "border-slate-200 bg-slate-50/60 opacity-80" : "border-slate-200 bg-white"}`}>
      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
        <ResourceGlyph type={i.resourceType} className="size-3.5 shrink-0" />
        <span className="truncate">
          {t(RESOURCE_KEY[i.resourceType])}
          {i.subType && <b className="ms-1 text-teal-700">{i.subType}</b>}
        </span>
      </span>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className={`size-2 self-center rounded-full ${DOT[i.status]}`} />
        <span className="text-2xl font-black text-slate-900">{i.available}</span>
        <span className="text-xs font-semibold text-slate-400">{t("outOf", { n: i.total })}</span>
      </div>
      <p className={`mt-0.5 text-xs font-bold ${WORD[i.status]}`}>{stale ? t("unverifiedTag") : t(STATUS_KEY[i.status])}</p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full ${DOT[i.status]}`}
          style={{ width: `${Math.max(pct, i.available > 0 ? 4 : 0)}%` }}
        />
      </div>
    </div>
  );
}

function BloodTile({ items, name, now }: { items: InventoryItem[]; name: string; now: number }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const units = items.reduce((n, i) => n + i.available, 0);
  const stale = items.every((i) => i.status === "UNKNOWN");
  const status: Status = stale ? "UNKNOWN" : units === 0 ? "FULL" : items.some((i) => i.status === "LOW") ? "LOW" : "AVAILABLE";
  return (
    <>
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-haspopup="dialog"
      className={`min-w-0 cursor-pointer rounded-xl border p-3 text-start transition hover:border-teal-400 ${stale ? "border-slate-200 bg-slate-50/60 opacity-80" : "border-slate-200 bg-white"}`}
    >
      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
        <ResourceGlyph type="BLOOD" className="size-3.5 shrink-0" />
        {t("blood")}
        <ChevronRight aria-hidden className="ms-auto size-3.5 text-slate-400" />
      </span>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className={`size-2 self-center rounded-full ${DOT[status]}`} />
        <span className="text-sm font-black text-slate-900">{t("bloodUnits", { n: units })}</span>
      </div>
      <p className={`mt-0.5 text-xs font-bold ${WORD[status]}`}>{stale ? t("unverifiedTag") : t("inStock")}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {items.map((i) => (
          <span key={i.subType} className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
            {i.subType}
          </span>
        ))}
      </div>
    </button>
    {open && <BloodDialog name={name} items={items} now={now} onClose={() => setOpen(false)} />}
    </>
  );
}
