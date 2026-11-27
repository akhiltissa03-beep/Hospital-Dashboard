"use client";

import { apiFetch, hospitalSignOut } from "@/lib/api";
import { Activity, BadgeCheck, Boxes, Building2, CheckCheck, ClipboardList, Clock, Droplet, HeartPulse, Stethoscope, UsersRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { PublicHospital, StoredItem } from "@/lib/api-types";
import { timeAgo } from "@/lib/geo";
import { BLOOD_GROUPS, RESOURCES, type ResourceType } from "@/lib/types";
import { REMIND_AFTER_MINS, STALE_MINS, deriveStatus } from "@/lib/derive";
import { FACILITY_TYPE_LABEL } from "@/lib/facility";
import AnimatedNumber from "./AnimatedNumber";
import ProfileFields, { type ProfileForm } from "./ProfileFields";
import Ring from "./Ring";
import { BloodTile, ResourceTile, StatCard, type TileHandlers } from "./ResourceTiles";
import DoctorsPanel from "./DoctorsPanel";
import ResourceGlyph from "../dashboard/ResourceGlyph";
import { Select } from "./Dropdown";
import PatientRegister from "./PatientRegister";
import PortalSidebar, { PAGES, PortalBottomNav, type Page } from "./PortalSidebar";
import { Field, PortalHeader, inputCls, primaryBtn } from "./ui";

type Action = Record<string, unknown> & { action: string };

// Wrapped so the "current time" is read only when something is saved, never while rendering
const clock = () => Date.now();

const keyOf = (i: { resourceType: string; subType?: string }) => i.resourceType + (i.subType ?? "");

export default function Portal({
  initial,
  serverNow,
}: {
  initial: PublicHospital;
  serverNow: number;
}) {
  const router = useRouter();
  const [h, setH] = useState(initial);
  const [now, setNow] = useState(serverNow);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [page, setPageState] = useState<Page>("dashboard");

  const setPage = (p: Page) => {
    setPageState(p);
    window.history.replaceState(null, "", p === "dashboard" ? window.location.pathname : "#" + p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Follow the address (#doctors): after a refresh, and when the back button or a link changes it
  useEffect(() => {
    const read = () => {
      const found = PAGES.find((x) => x.key === window.location.hash.slice(1));
      setPageState(found ? found.key : "dashboard");
    };
    const id = setTimeout(read, 0);
    window.addEventListener("hashchange", read);
    return () => {
      clearTimeout(id);
      window.removeEventListener("hashchange", read);
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const flash = (ok: boolean, text: string) => {
    setMsg({ ok, text });
    setTimeout(() => setMsg((m) => (m?.text === text ? null : m)), 3500);
  };

  /** Send an inventory action; `optimistic` updates the UI instantly and is rolled back on failure. */
  const send = async (a: Action, optimistic?: (items: StoredItem[]) => StoredItem[], okText?: string) => {
    const before = h;
    if (optimistic) setH({ ...h, inventory: optimistic(h.inventory) });
    try {
      const res = await apiFetch("/api/hospital/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(a),
      });
      const json = await res.json();
      if (res.status === 401) return router.push("/hospital/login");
      if (!res.ok) throw new Error(json.error ?? "Update failed");
      setH(json.hospital);
      setNow(clock());
      if (okText) flash(true, okText);
    } catch (e) {
      setH(before);
      flash(false, e instanceof Error ? e.message : "Update failed. Check your connection.");
    }
  };

  const patch = (it: StoredItem, fn: (i: StoredItem) => StoredItem) => (items: StoredItem[]) =>
    items.map((i) => (keyOf(i) === keyOf(it) ? fn(i) : i));

  const logout = async () => {
    await hospitalSignOut();
    router.push("/hospital/login");
    router.refresh();
  };

  const order = Object.keys(RESOURCES);
  const items = [...h.inventory].sort(
    (a, b) =>
      order.indexOf(a.resourceType) - order.indexOf(b.resourceType) ||
      BLOOD_GROUPS.indexOf(a.subType ?? "") - BLOOD_GROUPS.indexOf(b.subType ?? ""),
  );

  const newest = h.inventory.reduce((m, i) => Math.max(m, new Date(i.lastUpdatedAt).getTime()), 0);

  const [view, setView] = useState<"ALL" | "EQUIP" | "BLOOD">("ALL");

  const BED_TYPES: ResourceType[] = ["ICU_BED", "HDU_BED", "GENERAL_BED", "OXYGEN_BED"];
  const staleCount = items.filter((i) => deriveStatus(i, now) === "UNKNOWN").length;
  const freshUnits = items.filter((i) => deriveStatus(i, now) !== "UNKNOWN").reduce((n, i) => n + i.available, 0);
  const beds = items.filter((i) => BED_TYPES.includes(i.resourceType));
  const bedTotal = beds.reduce((n, i) => n + i.total, 0);
  const bedFree = beds.reduce((n, i) => n + i.available, 0);
  const occupancy = bedTotal > 0 ? Math.round((1 - bedFree / bedTotal) * 100) : null;
  const occColor = occupancy === null ? "#94a3b8" : occupancy >= 90 ? "#e11d48" : occupancy >= 70 ? "#f59e0b" : "#10b981";
  const equipment = items.filter((i) => i.resourceType !== "BLOOD");
  const blood = items.filter((i) => i.resourceType === "BLOOD");

  const handlersFor = (it: StoredItem): TileHandlers => {
    const key = { resourceType: it.resourceType, subType: it.subType };
    const stamp = () => new Date().toISOString();
    return {
      onDelta: (d) =>
        send(
          { action: "delta", delta: d, ...key },
          patch(it, (i) => ({
            ...i,
            available: Math.min(i.total, Math.max(0, i.available + d)),
            lastUpdatedAt: stamp(),
          })),
        ),
      onSet: (n) =>
        send({ action: "set", available: n, ...key }, patch(it, (i) => ({ ...i, available: n, lastUpdatedAt: stamp() }))),
      onSetTotal: (n) =>
        send(
          { action: "setTotal", total: n, ...key },
          patch(it, (i) => ({ ...i, total: n, available: Math.min(i.available, n), lastUpdatedAt: stamp() })),
        ),
      onFull: () =>
        send({ action: "full", ...key }, patch(it, (i) => ({ ...i, available: 0, lastUpdatedAt: stamp() }))),
      onRemove: () => {
        if (confirm("Remove this resource from your listing?"))
          send({ action: "remove", ...key }, (its) => its.filter((i) => keyOf(i) !== keyOf(it)), "Resource removed");
      },
    };
  };

  return (
    <>
      <PortalHeader
        right={
          <button onClick={logout} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
            Log out
          </button>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8 lg:pb-10">
        <PortalSidebar
          page={page}
          onPage={setPage}
          name={h.name}
          verified={h.status === "VERIFIED"}
          onLogout={logout}
        />

        <main id="portal-main" className="portal-canvas min-w-0">
        {msg && (
          <p
            role="status"
            className={`fade-up fixed inset-x-4 bottom-20 z-50 lg:bottom-4 mx-auto max-w-md rounded-xl px-4 py-3 text-center text-sm font-medium text-white shadow-lg ${
              msg.ok ? "bg-slate-900" : "bg-rose-600"
            }`}
          >
            {msg.text}
          </p>
        )}


        {page === "dashboard" && (
          <>
        {/* Hero */}
        <section className="portal-hero fade-up relative overflow-hidden rounded-3xl p-5 text-white shadow-xl shadow-teal-900/20 sm:p-8">
          <span aria-hidden className="portal-blob a" />
          <span aria-hidden className="portal-blob b" />

          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-50">
                <HeartPulse aria-hidden className="size-3.5" />
                {FACILITY_TYPE_LABEL[h.type]}
              </p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{h.name}</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-teal-50/90">
                Reg. no. <b>{h.registrationNo}</b> · {h.address}
              </p>
            </div>
            {h.status === "VERIFIED" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 shadow">
                <BadgeCheck aria-hidden className="size-4" /> Verified
              </span>
            ) : h.status === "REJECTED" ? (
              <span className="rounded-full bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-800 shadow">
                Registration not approved
              </span>
            ) : (
              <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 shadow">
                Not verified yet
              </span>
            )}
          </div>

          <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/15 p-3 backdrop-blur sm:p-4">
            <p className="flex items-center gap-2.5 text-sm">
              <span className="pulse-dot size-2.5 shrink-0 rounded-full bg-emerald-300" />
              <span>
                <b>Keep it fresh.</b>{" "}
                {h.inventory.length === 0
                  ? "Add your resources below to appear with live counts."
                  : `Last update ${timeAgo(new Date(newest).toISOString(), now)}. Families see this time.`}
              </span>
            </p>
            <button
              disabled={h.inventory.length === 0}
              onClick={() =>
                send(
                  { action: "confirm" },
                  (its) => its.map((i) => ({ ...i, lastUpdatedAt: new Date().toISOString() })),
                  "Confirmed: all counts marked as up to date",
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-teal-800 shadow transition hover:bg-teal-50 active:scale-95 disabled:opacity-60"
            >
              <CheckCheck aria-hidden className="size-4" /> Everything is the same
            </button>
          </div>
        </section>

        {h.inventory.length > 0 && now - newest >= REMIND_AFTER_MINS * 60_000 && (
          <div
            role="status"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
          >
            <p>
              <b>Please update your stock.</b> Your counts were last updated {timeAgo(new Date(newest).toISOString(), now)}.
              {now - newest >= STALE_MINS * 60_000
                ? " Families now see “Call to confirm” instead of your numbers."
                : ` After ${Math.round(STALE_MINS / 60)} hours families see “Call to confirm” instead of your numbers.`}{" "}
              Update the counts below, or press <b>Everything is the same</b> if nothing changed.
            </p>
          </div>
        )}

        {h.status === "REJECTED" && (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            <b>Why:</b> {h.statusNote || "No reason was given."} Please correct your details below (especially the registration number), or contact the support team. Your hospital is hidden from the public list until it is approved.
          </p>
        )}
        {h.status === "PENDING" && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-bold">How verification works</p>
            <ol className="mt-1.5 list-decimal space-y-1 ps-5">
              <li>Make sure your registration number, phone and address below are correct.</li>
              <li>Our team checks the registration number against the official record and calls the phone number.</li>
              <li>Once approved, your hospital appears on the public dashboard and in the app with the Verified badge. This usually takes 1 to 2 working days.</li>
            </ol>
            <p className="mt-2">
              Until then your hospital is not shown to the public, but you can set up your resources, doctors and patients. If you change the registration number, the review starts again and your hospital is hidden until it is approved again.
              Questions? Contact the support team from the footer.
            </p>
          </div>
        )}

        <AddResource existing={h.inventory} onAdd={(a) => send(a, undefined, "Resource added")} />

        {/* Overview */}
        <section aria-label="Overview" className="relative z-10 mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard index={0} label="Resources listed" tone="bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300" icon={<Boxes aria-hidden className="size-[18px]" />}>
            <p className="text-3xl font-extrabold">
              <AnimatedNumber value={items.length} />
            </p>
            <p className="mt-0.5 text-xs text-slate-500">beds, equipment and blood groups</p>
          </StatCard>

          <StatCard index={1} label="Units available" tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" icon={<Activity aria-hidden className="size-[18px]" />}>
            <p className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">
              <AnimatedNumber value={freshUnits} />
            </p>
            <p className="mt-0.5 text-xs text-slate-500">ready right now (fresh counts only)</p>
          </StatCard>

          <StatCard index={2} label="Bed occupancy" tone="bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300" icon={<HeartPulse aria-hidden className="size-[18px]" />}>
            <div className="flex items-center gap-3">
              <Ring pct={occupancy ?? 0} color={occColor} size={62}>
                {occupancy === null ? "–" : <span className="whitespace-nowrap text-[13px]"><AnimatedNumber value={occupancy} />%</span>}
              </Ring>
              <p className="text-xs leading-snug text-slate-500">
                {bedTotal > 0 ? (
                  <>
                    <b className="text-sm text-slate-800 dark:text-slate-100">{bedFree}</b> of {bedTotal} beds free
                  </>
                ) : (
                  "Add ICU, HDU or general beds"
                )}
              </p>
            </div>
          </StatCard>

          <StatCard
            index={3}
            label="Needs an update"
            tone={staleCount > 0 ? "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"}
            icon={<Clock aria-hidden className="size-[18px]" />}
          >
            <p className={`text-3xl font-extrabold ${staleCount > 0 ? "text-amber-700 dark:text-amber-300" : ""}`}>
              <AnimatedNumber value={staleCount} />
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {staleCount > 0 ? "counts are old. Press “Everything is the same”." : "all counts are up to date"}
            </p>
          </StatCard>
        </section>

        {/* Tiles */}
        <section className="mt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Availability</h2>
            <div role="tablist" aria-label="Show" className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-white/10">
              {(
                [
                  ["ALL", "All", items.length],
                  ["EQUIP", "Beds & equipment", equipment.length],
                  ["BLOOD", "Blood", blood.length],
                ] as const
              ).map(([k, label, n]) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={view === k}
                  onClick={() => setView(k)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                    view === k
                      ? "bg-white text-teal-700 shadow-sm dark:bg-[#18222f] dark:text-teal-300"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                  }`}
                >
                  {label} <span className="opacity-60">{n}</span>
                </button>
              ))}
            </div>
          </div>

          {items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-white/15">
              No resources yet. Use “Add a resource” below.
            </p>
          ) : (
            <div className="space-y-8">
              {view !== "BLOOD" && equipment.length > 0 && (
                <div>
                  {view === "ALL" && blood.length > 0 && (
                    <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">Beds & equipment</h3>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {equipment.map((it, i) => (
                      <ResourceTile key={keyOf(it)} item={it} now={now} index={i} h={handlersFor(it)} />
                    ))}
                  </div>
                </div>
              )}

              {view !== "EQUIP" && blood.length > 0 && (
                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
                    <Droplet aria-hidden className="size-4 text-rose-500" /> Blood stock
                  </h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {blood.map((it, i) => (
                      <BloodTile key={keyOf(it)} item={it} now={now} index={i} h={handlersFor(it)} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>


          </>
        )}

        {page === "doctors" && (
          <section aria-label="Doctors">
          <div className="fade-up mb-6 flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-lg shadow-teal-600/25">
              <Stethoscope aria-hidden className="size-6" />
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight">Doctors</h1>
              <p className="text-sm text-slate-500">Doctor details and daily timing: when each doctor comes and goes.</p>
            </div>
          </div>
            <DoctorsPanel flash={flash} kind="DOCTOR" />
          </section>
        )}

        {page === "employees" && (
          <section aria-label="Employees">
            <div className="fade-up mb-6 flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-lg shadow-teal-600/25">
                <UsersRound aria-hidden className="size-6" />
              </span>
              <div className="min-w-0">
                <h1 className="text-2xl font-extrabold tracking-tight">Employees</h1>
                <p className="text-sm text-slate-500">Nurses, technicians and other staff: details and daily timing.</p>
              </div>
            </div>
            <DoctorsPanel flash={flash} kind="EMPLOYEE" />
          </section>
        )}

        {page === "patients" && (
          <section aria-label="Patients">
          <div className="fade-up mb-6 flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-lg shadow-teal-600/25">
              <ClipboardList aria-hidden className="size-6" />
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight">Patients</h1>
              <p className="text-sm text-slate-500">Register patients and allot beds, blood and more. Details are stored encrypted.</p>
            </div>
          </div>
            <PatientRegister flash={flash} inventory={h.inventory} onHospital={setH} />
          </section>
        )}

        {page === "profile" && (
          <section aria-label="Hospital details">
          <div className="fade-up mb-6 flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white shadow-lg shadow-teal-600/25">
              <Building2 aria-hidden className="size-6" />
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight">Hospital details</h1>
              <p className="text-sm text-slate-500">Address, phone and registration shown to families.</p>
            </div>
          </div>
            <div className="fade-up rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-[#18222f]/90 sm:p-6">
              <ProfileEditor
                hospital={h}
                onSaved={(next) => {
                  setH(next);
                  flash(true, "Details saved");
                }}
              />
            </div>
          </section>
        )}

        <p className="mt-10 text-center text-xs text-slate-500">
          Patient details are stored encrypted and are never shown to the public.{" "}
          <Link href="/" target="_blank" rel="noopener noreferrer" className="underline">
            View public dashboard
          </Link>
        </p>
        </main>
      </div>
      <PortalBottomNav page={page} onPage={setPage} />
    </>
  );
}

function AddResource({
  existing,
  onAdd,
}: {
  existing: StoredItem[];
  onAdd: (a: Action) => void;
}) {
  const [type, setType] = useState<ResourceType>("ICU_BED");
  const [group, setGroup] = useState(BLOOD_GROUPS[0]);
  const [total, setTotal] = useState("10");
  const [available, setAvailable] = useState("5");

  const subType = type === "BLOOD" ? group : undefined;
  const exists = existing.some((i) => i.resourceType === type && i.subType === subType);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (exists) return;
    onAdd({ action: "add", resourceType: type, subType, total: Number(total), available: Number(available) });
  };

  return (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_-6px_rgba(7,60,60,0.28)] dark:shadow-[0_10px_28px_-8px_rgba(0,0,0,0.75)] dark:border-white/[0.14] dark:bg-[#18222f] sm:p-6">
      <h2 className="mb-3 text-lg font-semibold">Add a resource</h2>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-5">
        <div className="sm:col-span-2">
          <Field label="Resource">
            <Select
              label="Resource"
              value={type}
              onChange={(v) => setType(v as ResourceType)}
              options={(Object.keys(RESOURCES) as ResourceType[]).map((t) => ({
                value: t,
                label: RESOURCES[t].label,
                icon: <ResourceGlyph type={t} className="size-4" />,
              }))}
            />
          </Field>
        </div>
        {type === "BLOOD" && (
          <Field label="Blood group">
            <Select label="Blood group" value={group} onChange={setGroup} options={BLOOD_GROUPS.map((g) => ({ value: g, label: g }))} />
          </Field>
        )}
        <Field label="Total">
          <input type="number" min={0} className={inputCls} value={total} onChange={(e) => setTotal(e.target.value)} />
        </Field>
        <Field label="Available now">
          <input
            type="number"
            min={0}
            className={inputCls}
            value={available}
            onChange={(e) => setAvailable(e.target.value)}
          />
        </Field>
        <div className="flex items-end">
          <button disabled={exists} className={`${primaryBtn} w-full`}>
            {exists ? "Already added" : "Add"}
          </button>
        </div>
      </form>
    </section>
  );
}

function ProfileEditor({
  hospital,
  onSaved,
}: {
  hospital: PublicHospital;
  onSaved: (h: PublicHospital) => void;
}) {
  const [form, setForm] = useState<ProfileForm>({
    name: hospital.name,
    type: hospital.type,
    registrationNo: hospital.registrationNo,
    address: hospital.address,
    phone: hospital.phone,
    altPhone: hospital.altPhone,
    lat: String(hospital.lat),
    lng: String(hospital.lng),
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await apiFetch("/api/hospital/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not save");
      onSaved(json.hospital);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="mt-4 space-y-4">
      <ProfileFields value={form} onChange={setForm} />
      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button disabled={busy} className={primaryBtn}>
          {busy ? "Saving…" : "Save details"}
        </button>
      </div>
    </form>
  );
}
