import type { FacilityResult, FacilityType, ResourceType, Status } from "@/lib/types";
import type { MessageKey } from "@/lib/i18n";

export const STATUS_STYLE: Record<
  Status,
  { label: string; dot: string; badge: string; bar: string; accent: string; hex: string }
> = {
  AVAILABLE: {
    label: "Available",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20",
    bar: "bg-emerald-500",
    accent: "before:bg-emerald-500",
    hex: "#10b981",
  },
  LOW: {
    label: "Few left",
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20",
    bar: "bg-amber-500",
    accent: "before:bg-amber-500",
    hex: "#f59e0b",
  },
  FULL: {
    label: "Full",
    dot: "bg-rose-500",
    badge: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20",
    bar: "bg-rose-500",
    accent: "before:bg-rose-500",
    hex: "#f43f5e",
  },
  UNKNOWN: {
    label: "Not updated",
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-400/20",
    bar: "bg-slate-400",
    accent: "before:bg-slate-400",
    hex: "#94a3b8",
  },
};

const RANK: Record<Status, number> = { AVAILABLE: 0, LOW: 1, FULL: 2, UNKNOWN: 3 };

/** Best status across a facility's (filtered) inventory. */
export function bestStatus(f: FacilityResult): Status {
  return f.inventory.reduce<Status>(
    (acc, i) => (RANK[i.status] < RANK[acc] ? i.status : acc),
    "UNKNOWN",
  );
}


/** Translation keys for labels that come from data (resource, status, facility type). */
export const RESOURCE_KEY: Record<ResourceType, MessageKey> = {
  ICU_BED: "icu",
  HDU_BED: "hdu",
  GENERAL_BED: "general",
  OXYGEN_BED: "oxygen",
  VENTILATOR: "ventilator",
  BLOOD: "blood",
  ANTIVENOM: "antivenom",
  DIALYSIS: "dialysis",
};

export const STATUS_KEY: Record<Status, MessageKey> = {
  AVAILABLE: "available",
  LOW: "fewLeft",
  FULL: "full",
  UNKNOWN: "notUpdated",
};

export const TYPE_KEY: Record<FacilityType, MessageKey> = {
  GOVT_HOSPITAL: "govt",
  PRIVATE_HOSPITAL: "privateHospital",
  MEDICAL_COLLEGE: "medCollege",
  BLOOD_BANK: "bloodBank",
  CHC: "chc",
};
