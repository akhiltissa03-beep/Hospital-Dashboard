import type { InventoryItem, Status } from "./types";

/**
 * Stock that was not updated for this long is shown as "Call to confirm" instead of a number. One rule for beds,
 * devices and blood; it must equal STALE_HOURS in the backend (default 24).
 */
export const STALE_MINS = 24 * 60;
/** The hospital portal asks the team to update once the newest update is this old (the backend e-mails them then too). */
export const REMIND_AFTER_MINS = 20 * 60;

export function deriveStatus(
  item: Pick<InventoryItem, "resourceType" | "total" | "available" | "lastUpdatedAt">,
  now = Date.now(),
): Status {
  const ageMins = (now - new Date(item.lastUpdatedAt).getTime()) / 60000;
  if (ageMins > STALE_MINS) return "UNKNOWN";
  if (item.available <= 0) return "FULL";
  if (item.available / Math.max(item.total, 1) <= 0.25 || item.available <= 2) return "LOW";
  return "AVAILABLE";
}
