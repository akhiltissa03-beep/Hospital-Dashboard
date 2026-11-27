# LifeLine website

The public dashboard, the hospital portal and the admin review screen. **Frontend only** (Next.js 16, React 19,
Tailwind). It has no database, no API routes and no secrets: all data and every login live in the LifeLine backend
(`../API`, NestJS + MySQL). The mobile app (`../Mobile-App`) uses the same backend.

```
API                NestJS + MySQL               http://localhost:4000/api
Dashboard          this website (Next.js)       http://localhost:3001
Mobile-App         mobile app (Expo)            talks to the API
```

## Run

Start the backend first (see its README), then:

```bash
npm install
npm run dev        # http://localhost:3001  (also on your Wi-Fi address, so a phone can open it)
# production:
npm run build && npm start
```

## Settings (`.env`)

| Name | Meaning |
|---|---|
| `NEXT_PUBLIC_API_URL` | Where the **browser** reaches the backend, e.g. `https://api.example.com`. Empty = same host as the page, port 4000 (works from a phone on the same Wi-Fi) |
| `API_URL` | Where the **Next.js server** reaches the backend for the first paint of the public list. Empty = `NEXT_PUBLIC_API_URL`, or `http://localhost:4000` |

`NEXT_PUBLIC_API_URL` is baked into the build: change it, then run `npm run build` again.

The backend must list this website in its `CORS_ORIGINS` (empty is accepted in development only).

## How login works here

All of it is in [`lib/api.ts`](lib/api.ts).

- **Hospital**: the short-lived access token is kept **in memory only**. The long-lived refresh token is an `httpOnly` cookie set by the backend, so page scripts can never read it. After a reload the first call quietly signs in again from that cookie. An expired token is refreshed and the request retried once. If the login is really gone (logged out elsewhere, expired), any screen sends the user to `/hospital/login`.
- **Admin**: a 2-hour token in `sessionStorage` (gone when the tab closes). No refresh token on purpose.
- Screens call `apiFetch("/api/hospital/...")` and the right login is added by the path. Never use plain `fetch` for the LifeLine API, and never put tokens in `localStorage`.
- The Excel export is a download through `downloadHospitalFile`, because a plain link cannot carry the token.

The cookie is `SameSite=Strict`, so the website and the backend must be on the same site (for example `app.example.com`
and `api.example.com`; `localhost` on different ports counts as the same site).

## Layout

```
app/              pages (home, hospital, hospital/login, hospital/register, admin, admin/login, terms)
components/       screens and widgets (Dashboard, hospital/Portal, hospital/HospitalGate, admin/AdminGate ...)
lib/api.ts        the one place that knows the backend address, tokens and refresh
lib/api-types.ts  the shapes of what the backend returns (types only)
lib/i18n/         22 languages
```

When the backend changes a response, update `lib/api-types.ts` to match.
