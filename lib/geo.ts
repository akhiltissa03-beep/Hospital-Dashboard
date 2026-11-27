export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

type TimeT = (key: "justNow" | "minAgo" | "hAgo" | "dAgo", vars?: { n: number }) => string;

const EN: Record<"justNow" | "minAgo" | "hAgo" | "dAgo", string> = {
  justNow: "just now",
  minAgo: "{n} min ago",
  hAgo: "{n} h ago",
  dAgo: "{n} d ago",
};

/** "12 min ago". Pass a translator `t` to localise; defaults to English. */
export function timeAgo(iso: string, now = Date.now(), t?: TimeT): string {
  const tr: TimeT = t ?? ((k, v) => EN[k].replace("{n}", String(v?.n ?? "")));
  const mins = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (mins < 1) return tr("justNow");
  if (mins < 60) return tr("minAgo", { n: mins });
  const h = Math.floor(mins / 60);
  if (h < 24) return tr("hAgo", { n: h });
  return tr("dAgo", { n: Math.floor(h / 24) });
}
