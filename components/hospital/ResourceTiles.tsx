"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { StoredItem } from "@/lib/api-types";
import { deriveStatus } from "@/lib/derive";
import { timeAgo } from "@/lib/geo";
import { RESOURCES, type Status } from "@/lib/types";
import ResourceGlyph from "../dashboard/ResourceGlyph";
import { STATUS_STYLE } from "../status";

export interface TileHandlers {
  onDelta: (d: number) => void;
  onSet: (n: number) => void;
  onSetTotal: (n: number) => void;
  onFull: () => void;
  onRemove: () => void;
}

const ACCENT: Record<Status, string> = {
  AVAILABLE: "bg-emerald-500",
  LOW: "bg-amber-500",
  FULL: "bg-rose-500",
  UNKNOWN: "bg-slate-400",
};

const glass =
  "portal-card rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm backdrop-blur hover:shadow-lg dark:border-white/10 dark:bg-[#18222f]/90";

/** Editable number: type a value, press Enter or leave the field to save. */
export function CountInput({
  value,
  max,
  small,
  className,
  label,
  onCommit,
}: {
  value: number;
  max?: number;
  small?: boolean;
  /** replaces the default size classes */
  className?: string;
  label: string;
  onCommit: (n: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const n = Math.round(Number(draft));
    setDraft(null);
    if (draft !== "" && Number.isFinite(n) && n >= 0 && n !== value) onCommit(max !== undefined ? Math.min(n, max) : n);
  };

  return (
    <input
      aria-label={label}
      inputMode="numeric"
      value={draft ?? String(value)}
      onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 6))}
      onFocus={(e) => e.target.select()}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      className={`rounded-lg bg-transparent text-center font-extrabold tabular-nums outline-none focus:bg-slate-100 dark:focus:bg-white/10 ${
        className ?? (small ? "w-12 text-xs" : "w-20 text-4xl")
      }`}
    />
  );
}

function Bar({ pct, status }: { pct: number; status: Status }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
      <div
        className={`h-full rounded-full ${ACCENT[status]} transition-[width] duration-700 ease-out`}
        style={{ width: `${Math.max(pct, 0)}%` }}
      />
    </div>
  );
}

/** One resource (bed type, ventilator, ...) with big +/- buttons. */
export function ResourceTile({
  item: it,
  now,
  index,
  h,
}: {
  item: StoredItem;
  now: number;
  index: number;
  h: TileHandlers;
}) {
  const status = deriveStatus(it, now);
  const s = STATUS_STYLE[status];
  const pct = it.total ? Math.round((it.available / it.total) * 100) : 0;

  return (
    <div style={{ animationDelay: `${Math.min(index, 10) * 55}ms` }} className={`fade-up overflow-hidden p-4 ${glass}`}>
      <span aria-hidden className={`absolute inset-x-0 top-0 h-1 ${ACCENT[status]}`} />

      <div className="flex items-start justify-between gap-2">
        <p className="flex items-center gap-2 font-bold">
          <span className="grid size-8 place-items-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
            <ResourceGlyph type={it.resourceType} className="size-[18px]" />
          </span>
          {RESOURCES[it.resourceType].label}
        </p>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${s.badge}`}>{s.label}</span>
      </div>

      <div className="my-4 flex items-center justify-between gap-2">
        <button
          aria-label="Decrease"
          onClick={() => h.onDelta(-1)}
          className="grid size-12 place-items-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-90 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20"
        >
          <Minus aria-hidden className="size-5" strokeWidth={3} />
        </button>

        <div className="text-center">
          <span key={it.available} className="num-pop">
            <CountInput value={it.available} max={it.total} label="Available count" onCommit={h.onSet} />
          </span>
          <p className="text-xs text-slate-500">
            of <CountInput small value={it.total} label="Total count" onCommit={h.onSetTotal} /> total
          </p>
        </div>

        <button
          aria-label="Increase"
          onClick={() => h.onDelta(1)}
          className="grid size-12 place-items-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 transition hover:bg-emerald-700 active:scale-90"
        >
          <Plus aria-hidden className="size-5" strokeWidth={3} />
        </button>
      </div>

      <Bar pct={pct} status={status} />

      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500">Updated {timeAgo(it.lastUpdatedAt, now)}</span>
        <span className="flex items-center gap-1.5">
          <button
            onClick={h.onFull}
            className="rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 transition hover:bg-rose-100 active:scale-95 dark:bg-rose-500/10 dark:text-rose-300"
          >
            Mark FULL
          </button>
          <button
            onClick={h.onRemove}
            aria-label="Remove resource"
            title="Remove resource"
            className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </span>
      </div>
    </div>
  );
}

/** A compact tile for one blood group, so the eight groups fit neatly in a grid. */
export function BloodTile({
  item: it,
  now,
  index,
  h,
}: {
  item: StoredItem;
  now: number;
  index: number;
  h: TileHandlers;
}) {
  const status = deriveStatus(it, now);
  const pct = it.total ? Math.round((it.available / it.total) * 100) : 0;

  return (
    <div style={{ animationDelay: `${Math.min(index, 10) * 45}ms` }} className={`fade-up overflow-hidden p-3 ${glass}`}>
      <span aria-hidden className={`absolute inset-x-0 top-0 h-1 ${ACCENT[status]}`} />
      <div className="flex items-center justify-between">
        <span className="rounded-lg bg-rose-50 px-2 py-0.5 text-sm font-extrabold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          {it.subType}
        </span>
        <button
          onClick={h.onRemove}
          aria-label={`Remove ${it.subType}`}
          title="Remove"
          className="grid size-6 place-items-center rounded-md text-slate-300 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 aria-hidden className="size-3.5" />
        </button>
      </div>

      <div className="my-2 flex items-center justify-between gap-1">
        <button
          aria-label={`Decrease ${it.subType}`}
          onClick={() => h.onDelta(-1)}
          className="grid size-9 place-items-center rounded-lg bg-slate-100 transition hover:bg-slate-200 active:scale-90 dark:bg-white/10 dark:hover:bg-white/20"
        >
          <Minus aria-hidden className="size-4" strokeWidth={3} />
        </button>
        <div className="text-center leading-none">
          <span key={it.available} className="num-pop">
            <CountInput value={it.available} max={it.total} label={`${it.subType} available`} onCommit={h.onSet} />
          </span>
          <p className="mt-0.5 text-[10px] text-slate-500">
            of <CountInput small value={it.total} label={`${it.subType} total`} onCommit={h.onSetTotal} />
          </p>
        </div>
        <button
          aria-label={`Increase ${it.subType}`}
          onClick={() => h.onDelta(1)}
          className="grid size-9 place-items-center rounded-lg bg-emerald-600 text-white transition hover:bg-emerald-700 active:scale-90"
        >
          <Plus aria-hidden className="size-4" strokeWidth={3} />
        </button>
      </div>

      <Bar pct={pct} status={status} />
      <p className="mt-1.5 truncate text-[10px] text-slate-500">{timeAgo(it.lastUpdatedAt, now)}</p>
    </div>
  );
}

/** One summary card in the overview row. */
export function StatCard({
  index,
  label,
  icon,
  tone,
  children,
}: {
  index: number;
  label: string;
  icon: ReactNode;
  tone: string;
  children: ReactNode;
}) {
  return (
    <div style={{ animationDelay: `${120 + index * 80}ms` }} className={`fade-up p-4 sm:p-5 ${glass}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-500 sm:text-sm">{label}</p>
        <span className={`grid size-9 place-items-center rounded-xl ${tone}`}>{icon}</span>
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}
