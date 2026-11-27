import type { AvailabilityPage, PublicHospital } from "./api-types";

/**
 * Everything this website knows about the LifeLine backend lives in this file: where it is, how to log in, and how
 * to call it.
 *
 * Address:   NEXT_PUBLIC_API_URL (for example https://api.example.com), read from .env and used by the browser.
 *            API_URL (server only) can point the server-rendered pages at a different, internal address; without it
 *            NEXT_PUBLIC_API_URL is used. There is no built-in address: when none is set, calls fail with a clear message.
 *
 * Hospital login:
 *   - the short-lived access token is kept in memory only (never in localStorage or a cookie JavaScript can read);
 *   - the long-lived refresh token is an httpOnly cookie that only the backend can read. After a page reload there is
 *     no access token, so the first call quietly asks the backend for one with that cookie.
 *   - a 401 triggers one refresh and one retry. If that fails too the caller sees the 401 and shows the login page.
 *
 * Admin login: a 2-hour token kept in sessionStorage (it disappears when the tab is closed). The admin account has no
 *   refresh token on purpose.
 */

const PUBLIC_URL = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
const NOT_SET = "The backend address is not set. Add NEXT_PUBLIC_API_URL to .env (see .env.example) and restart.";

/** The backend address, as seen from the browser. */
export function apiBase(): string {
  if (!PUBLIC_URL) throw new Error(NOT_SET);
  return PUBLIC_URL;
}

/** The backend address, as seen from the Next.js server (for server-rendered pages). */
export function serverApiBase(): string {
  const url = (process.env.API_URL?.trim() || PUBLIC_URL || "").replace(/\/+$/, "");
  if (!url) throw new Error(NOT_SET);
  return url;
}

const COOKIE_MODE = { "X-Auth-Mode": "cookie" } as const; // asks the backend to keep the refresh token in an httpOnly cookie
const JSON_HEADERS = { "Content-Type": "application/json" } as const;

// ---------- hospital session ----------

let accessToken: string | null = null;
let refreshing: Promise<boolean> | null = null;

/** Swaps the refresh cookie for a new access token. One call at a time: parallel callers share the same answer. */
export function refreshAccess(): Promise<boolean> {
  refreshing ??= (async () => {
    try {
      const attempt = () =>
        fetch(`${apiBase()}/api/hospital/refresh`, {
          method: "POST",
          credentials: "include",
          headers: { ...JSON_HEADERS, ...COOKIE_MODE },
          body: "{}",
        });
      let res = await attempt();
      // Two tabs opened at the same moment both present the same single-use cookie: the backend accepts one and
      // answers 401 to the other. By the time we try again the browser holds the new cookie the first tab received.
      if (res.status === 401) {
        await new Promise((r) => setTimeout(r, 700));
        res = await attempt();
      }
      if (!res.ok) {
        accessToken = null;
        return false;
      }
      accessToken = ((await res.json()) as { token: string }).token;
      return true;
    } catch {
      return false; // backend not reachable: keep the current token, the caller shows its own error
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

export type LoginResult = { ok: true; hospital: PublicHospital } | { ok: false; error: string };

/** Hospital login or registration. On success the access token is kept and the refresh cookie is set by the backend. */
export async function hospitalSignIn(mode: "login" | "register", body: Record<string, unknown>): Promise<LoginResult> {
  const res = await fetch(`${apiBase()}/api/hospital/${mode}`, {
    method: "POST",
    credentials: "include",
    headers: { ...JSON_HEADERS, ...COOKIE_MODE },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as { token?: string; hospital?: PublicHospital; error?: string };
  if (!res.ok || !json.token || !json.hospital) return { ok: false, error: json.error ?? "Something went wrong" };
  accessToken = json.token;
  return { ok: true, hospital: json.hospital };
}

/** Ends the login on the server (revokes the refresh token, clears the cookie) and forgets the access token. */
export async function hospitalSignOut(): Promise<void> {
  accessToken = null;
  try {
    await fetch(`${apiBase()}/api/hospital/logout`, {
      method: "POST",
      credentials: "include",
      headers: { ...JSON_HEADERS, ...COOKIE_MODE },
      body: "{}",
    });
  } catch {
    // offline: the server-side login still expires on its own
  }
}

/** A call that needs the hospital to be logged in. Adds the token, and on a 401 refreshes once and tries again. */
async function hospitalFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const send = () => {
    const headers = new Headers(init.headers);
    if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
    return fetch(`${apiBase()}${path}`, { ...init, headers, credentials: "include" });
  };
  if (!accessToken) await refreshAccess(); // first call after a page reload: sign in again from the cookie
  const res = await send();
  if (res.status !== 401) return res;
  if (await refreshAccess()) {
    const retry = await send();
    if (retry.status !== 401) return retry;
  }
  // The login is really gone (logged out in another tab, expired after 30 days, revoked). Whatever screen asked,
  // the right thing is the login page. /me is left to its own page (HospitalGate), which redirects by itself.
  if (path !== "/api/hospital/me") sendToLogin();
  return res;
}

function sendToLogin(): void {
  if (typeof window === "undefined") return;
  if (/^\/hospital\/(login|register)/.test(window.location.pathname)) return;
  // Not inside a React component, so no router here; a full page load also clears everything held in memory.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/hospital/login");
}

/** The logged-in hospital, or null when there is no valid login (show the login page). */
export async function getHospital(): Promise<PublicHospital | null> {
  const res = await hospitalFetch("/api/hospital/me");
  if (!res.ok) return null;
  return ((await res.json()) as { hospital: PublicHospital }).hospital;
}

// ---------- admin session ----------

const ADMIN_KEY = "ll_admin_token";
const adminToken = (): string | null => {
  try {
    return sessionStorage.getItem(ADMIN_KEY);
  } catch {
    return null;
  }
};
export const hasAdminToken = () => adminToken() !== null;

export async function adminSignIn(email: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await fetch(`${apiBase()}/api/admin/login`, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ email, password }),
  });
  const json = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
  if (!res.ok || !json.token) return { ok: false, error: json.error ?? "Could not log in" };
  try {
    sessionStorage.setItem(ADMIN_KEY, json.token);
  } catch {
    return { ok: false, error: "This browser blocks session storage, so the admin login cannot be kept" };
  }
  return { ok: true };
}

export function adminSignOut(): void {
  try {
    sessionStorage.removeItem(ADMIN_KEY);
  } catch {
    // nothing stored
  }
}

async function adminFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const t = adminToken();
  if (t) headers.set("Authorization", `Bearer ${t}`);
  const res = await fetch(`${apiBase()}${path}`, { ...init, headers });
  if (res.status === 401) adminSignOut(); // expired: the caller sends the user to the login page
  return res;
}

// ---------- the one function the screens call ----------

/**
 * Same as `fetch`, for the LifeLine API. Pass the path only (`/api/hospital/inventory`). The right login is added by
 * path: `/api/hospital/...` uses the hospital login, `/api/admin/...` the admin login, everything else is public.
 */
export function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  if (path.startsWith("/api/hospital/")) return hospitalFetch(path, init);
  if (path.startsWith("/api/admin/")) return adminFetch(path, init);
  return fetch(`${apiBase()}${path}`, init);
}

/** Downloads a file the hospital is allowed to get (the Excel register). A plain link cannot send the login token. */
export async function downloadHospitalFile(path: string, fallbackName: string): Promise<void> {
  const res = await apiFetch(path);
  if (!res.ok) {
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(json.error ?? "Download failed");
  }
  const name = /filename="?([^";]+)"?/i.exec(res.headers.get("content-disposition") ?? "")?.[1] ?? fallbackName;
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Server-rendered first paint of the public list. Never throws: an empty list is shown if the backend is down. */
export async function loadAvailabilityOnServer(): Promise<AvailabilityPage> {
  const empty: AvailabilityPage = {
    facilities: [],
    hasMore: false,
    total: 0,
    totalCapped: false,
    summary: { facilities: 0, available: 0, low: 0, full: 0, stale: 0 },
  };
  try {
    const res = await fetch(`${serverApiBase()}/api/availability`, { cache: "no-store" });
    if (!res.ok) return empty;
    return (await res.json()) as AvailabilityPage;
  } catch {
    return empty;
  }
}
