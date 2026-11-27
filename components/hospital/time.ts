/** Small date and time helpers for the portal. Everything is shown in India time (IST). */

const TZ = "Asia/Kolkata";

/** "9:05 AM" */
export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ });

/** "09:05" (24 hour, for the time input fields) */
export const hhmm = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ });

/** "3h 20m" */
export const fmtDuration = (ms: number) => {
  const m = Math.max(0, Math.round(ms / 60000));
  return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m}m`;
};

/** "Mon, 23 Nov" from "2026-11-23" */
export const fmtDay = (day: string) =>
  new Date(day + "T00:00:00Z").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** The `n` days up to and including `today`, oldest first. */
export const lastDays = (today: string, n: number): string[] => {
  const base = Date.parse(today + "T00:00:00Z");
  return Array.from({ length: n }, (_, i) => new Date(base - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10));
};

/** The India date ("2026-11-23") of a moment given as an ISO time. */
export const istDayOf = (iso: string) => new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 10);

/** Whole days between two "YYYY-MM-DD" dates (b minus a). */
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86_400_000);

export const clock = () => Date.now();
