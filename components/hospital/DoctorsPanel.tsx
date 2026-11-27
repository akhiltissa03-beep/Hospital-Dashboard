"use client";

import { apiFetch } from "@/lib/api";
import { LogIn, LogOut, Pencil, Plus, Search, Stethoscope, UserCheck, UserMinus, Users, UserX, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { Attendance, Doctor, Kind } from "@/lib/api-types";
import AnimatedNumber from "./AnimatedNumber";
import { Combobox, Select } from "./Dropdown";
import { StatCard } from "./ResourceTiles";
import { clock, daysBetween, fmtDay, fmtDuration, fmtTime, hhmm, istDayOf, lastDays } from "./time";
import { Field, inputCls, primaryBtn } from "./ui";

interface Data {
  today: string;
  serverNow: number;
  doctors: Doctor[];
  attendance: Attendance[];
}

const SPECIALTIES = [
  "General Medicine", "Pediatrics", "Obstetrics & Gynaecology", "Orthopaedics", "General Surgery", "Cardiology",
  "Neurology", "Emergency Medicine", "Anaesthesia", "Radiology", "ENT", "Ophthalmology", "Dermatology",
  "Psychiatry", "Pathology", "Dentistry",
];

const ROLES = [
  "Nurse", "Ward boy / attendant", "Pharmacist", "Lab technician", "Radiographer", "Receptionist", "Billing / accounts",
  "Administrator", "Security", "Housekeeping", "Ambulance driver", "Paramedic", "Dietician", "Physiotherapist",
  "OT technician", "Store keeper",
];
const DEPARTMENTS = [
  "Emergency", "ICU", "OPD", "Wards", "Operation theatre", "Pharmacy", "Laboratory", "Radiology", "Reception",
  "Administration", "Maternity", "Pediatrics", "Blood bank", "Dialysis",
];

export interface Cfg {
  many: string;
  one: string;
  name: string;
  namePh: string;
  role: string;
  rolePh: string;
  roles: string[];
  sub: string;
  subPh: string;
  subs: string[];
  noRole: string;
  search: string;
  empty: string;
  emptyHelp: string;
}

const KINDS: Record<Kind, Cfg> = {
  DOCTOR: {
    many: "Doctors", one: "doctor", name: "Doctor name", namePh: "Dr. Anita Deshmukh",
    role: "Specialty", rolePh: "Pediatrics", roles: SPECIALTIES,
    sub: "Qualification", subPh: "MBBS, MD", subs: [],
    noRole: "No specialty added", search: "Search doctor or specialty", empty: "No doctors yet",
    emptyHelp: "Add your doctors, then press Check in when they arrive and Check out when they leave.",
  },
  EMPLOYEE: {
    many: "Employees", one: "employee", name: "Employee name", namePh: "Sunita Kamble",
    role: "Role / designation", rolePh: "Nurse", roles: ROLES,
    sub: "Department / ward", subPh: "ICU", subs: DEPARTMENTS,
    noRole: "No role added", search: "Search employee or role", empty: "No employees yet",
    emptyHelp: "Add your nurses, technicians and other staff, then press Check in when they arrive and Check out when they leave.",
  },
};
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const AVATAR = [
  "from-teal-500 to-emerald-500",
  "from-sky-500 to-indigo-500",
  "from-violet-500 to-fuchsia-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
];
const avatarOf = (name: string) => AVATAR[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR.length];
const initials = (name: string) =>
  name
    .replace(/^dr\.?\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

const SHIFT_MS = 8 * 3_600_000; // a normal working day, for the progress bar

type Toast = (ok: boolean, text: string) => void;

export default function DoctorsPanel({ flash, kind }: { flash: Toast; kind: Kind }) {
  const K = KINDS[kind];
  const [data, setData] = useState<Data | null>(null);
  const [now, setNow] = useState(0);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await apiFetch(`/api/hospital/doctors?kind=${kind}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `Could not load ${K.many.toLowerCase()}`);
      setData(json);
      setNow(json.serverNow);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : `Could not load ${K.many.toLowerCase()}`);
    }
  }, [kind, K.many]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const tick = setInterval(() => setNow(clock()), 30_000); // keeps "worked so far" moving
    return () => {
      clearTimeout(first);
      clearInterval(tick);
    };
  }, [load]);

  /** Send a change, then reload. Shows the server's message when it is refused. */
  const act = useCallback(
    async (body: Record<string, unknown>, okText?: string): Promise<boolean> => {
      try {
        const res = await apiFetch("/api/hospital/doctors", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Could not save");
        if (okText) flash(true, okText);
        await load();
        return true;
      } catch (e) {
        flash(false, e instanceof Error ? e.message : "Could not save");
        return false;
      }
    },
    [flash, load],
  );

  const days7 = useMemo(() => (data ? lastDays(data.today, 7) : []), [data]);

  const todayOf = useCallback(
    (id: string) => data?.attendance.find((a) => a.doctorId === id && a.day === data.today),
    [data],
  );

  const stats = useMemo(() => {
    if (!data) return { total: 0, on: 0, left: 0, none: 0 };
    let on = 0;
    let left = 0;
    for (const d of data.doctors) {
      const a = todayOf(d.id);
      if (a?.checkIn && !a.checkOut) on++;
      else if (a?.checkOut) left++;
    }
    return { total: data.doctors.length, on, left, none: data.doctors.length - on - left };
  }, [data, todayOf]);

  if (error && !data)
    return (
      <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
        {error}{" "}
        <button onClick={load} className="font-bold underline">
          Try again
        </button>
      </p>
    );
  if (!data) return <Skeleton />;

  const shown = data.doctors.filter((d) => {
    const t = q.trim().toLowerCase();
    return !t || d.name.toLowerCase().includes(t) || d.specialty.toLowerCase().includes(t);
  });

  return (
    <div className="space-y-6">
      {/* Roster summary */}
      <section aria-label={`${K.many} today`} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard index={0} label={K.many} tone="bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300" icon={<Users aria-hidden className="size-[18px]" />}>
          <p className="text-3xl font-extrabold"><AnimatedNumber value={stats.total} /></p>
          <p className="mt-0.5 text-xs text-slate-500">on your list</p>
        </StatCard>
        <StatCard index={1} label="On duty now" tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" icon={<UserCheck aria-hidden className="size-[18px]" />}>
          <p className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300"><AnimatedNumber value={stats.on} /></p>
          <p className="mt-0.5 text-xs text-slate-500">arrived and not left yet</p>
        </StatCard>
        <StatCard index={2} label="Left for the day" tone="bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300" icon={<UserMinus aria-hidden className="size-[18px]" />}>
          <p className="text-3xl font-extrabold"><AnimatedNumber value={stats.left} /></p>
          <p className="mt-0.5 text-xs text-slate-500">checked out today</p>
        </StatCard>
        <StatCard index={3} label="Not arrived" tone="bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" icon={<UserX aria-hidden className="size-[18px]" />}>
          <p className="text-3xl font-extrabold text-amber-700 dark:text-amber-300"><AnimatedNumber value={stats.none} /></p>
          <p className="mt-0.5 text-xs text-slate-500">no arrival time yet</p>
        </StatCard>
      </section>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={K.search}
            aria-label={`Search ${K.many.toLowerCase()}`}
            className={`${inputCls} ps-10`}
          />
        </div>
        <button onClick={() => setAdding((v) => !v)} className={`${primaryBtn} inline-flex items-center gap-2`} aria-expanded={adding}>
          {adding ? <X aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" />}
          {adding ? "Close" : `Add ${K.one}`}
        </button>
      </div>

      {adding && (
        <div className="fade-up rounded-2xl border border-teal-200 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-teal-500/30 dark:bg-[#18222f]/90 sm:p-5">
          <h3 className="mb-3 flex items-center gap-2 font-bold">
            <Stethoscope aria-hidden className="size-5 text-teal-600" /> New {K.one}
          </h3>
          <DoctorForm
            cfg={K}
            submitLabel={`Add ${K.one}`}
            onSubmit={async (v) => {
              const ok = await act({ action: "add", kind, ...v }, `${cap(K.one)} added`);
              if (ok) setAdding(false);
              return ok;
            }}
          />
        </div>
      )}

      {/* People */}
      {data.doctors.length === 0 ? (
        <div className="fade-up rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-white/15">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15">
            <Stethoscope aria-hidden className="size-7" />
          </span>
          <p className="mt-3 font-bold">{K.empty}</p>
          <p className="mt-1 text-sm text-slate-500">{K.emptyHelp}</p>
        </div>
      ) : shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-white/15">
          No {K.one} matches “{q}”.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((d, i) => (
            <DoctorCard
              key={d.id}
              doctor={d}
              index={i}
              today={data.today}
              now={now}
              days={days7}
              records={data.attendance.filter((a) => a.doctorId === d.id)}
              act={act}
              cfg={K}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- one doctor ---------- */

function DoctorCard({
  doctor: d,
  index,
  today,
  now,
  days,
  records,
  act,
  cfg,
}: {
  doctor: Doctor;
  cfg: Cfg;
  index: number;
  today: string;
  now: number;
  days: string[];
  records: Attendance[];
  act: (body: Record<string, unknown>, okText?: string) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const rec = records.find((r) => r.day === today);
  const state: "ON" | "LEFT" | "NONE" = rec?.checkIn ? (rec.checkOut ? "LEFT" : "ON") : "NONE";

  const workedMs = rec?.checkIn
    ? (rec.checkOut ? new Date(rec.checkOut).getTime() : now) - new Date(rec.checkIn).getTime()
    : 0;
  const pct = Math.min(100, Math.round((workedMs / SHIFT_MS) * 100));

  // This month: days with a check-in, and days with none (leave). Counted from the 1st, or from the day the
  // person was added if that is later. Today only counts once the person has checked in.
  const monthStart = today.slice(0, 8) + "01";
  const joined = istDayOf(d.createdAt);
  const from = joined > monthStart ? joined : monthStart;
  const inMonth = records.filter((r) => r.checkIn && r.day >= from && r.day <= today);
  const activeDays = inMonth.length;
  const pastActive = inMonth.filter((r) => r.day < today).length;
  const leaveDays = Math.max(0, daysBetween(from, today) - pastActive);

  // hours worked on each of the last 7 days, for the small bars
  const hours = days.map((day) => {
    const r = records.find((x) => x.day === day);
    if (!r?.checkIn) return 0;
    const end = r.checkOut ? new Date(r.checkOut).getTime() : day === today ? now : new Date(r.checkIn).getTime();
    return Math.max(0, (end - new Date(r.checkIn).getTime()) / 3_600_000);
  });

  const run = async (body: Record<string, unknown>, ok?: string) => {
    setBusy(true);
    await act({ doctorId: d.id, ...body }, ok);
    setBusy(false);
  };

  const pill =
    state === "ON"
      ? "bg-emerald-100 text-emerald-800 ring-emerald-300/60 dark:bg-emerald-500/15 dark:text-emerald-300"
      : state === "LEFT"
        ? "bg-sky-100 text-sky-800 ring-sky-300/60 dark:bg-sky-500/15 dark:text-sky-300"
        : "bg-slate-100 text-slate-600 ring-slate-300/60 dark:bg-white/10 dark:text-slate-300";

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      className="portal-card fade-up overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur hover:shadow-lg dark:border-white/10 dark:bg-[#18222f]/90"
    >
      <div className="flex items-start gap-3">
        <span className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-base font-extrabold text-white shadow-md ${avatarOf(d.name)}`}>
          {initials(d.name)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold leading-tight">{d.name}</h3>
          <p className="mt-0.5 truncate text-xs text-slate-500">{[d.specialty, d.qualification].filter(Boolean).join(" · ") || cfg.noRole}</p>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${pill}`}>
          {state === "ON" && <span className="pulse-dot size-1.5 rounded-full bg-emerald-500" />}
          {state === "ON" ? "On duty" : state === "LEFT" ? "Left" : "Not in yet"}
        </span>
      </div>

      {/* Today */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <TimeBox label="Came" value={rec?.checkIn ? fmtTime(rec.checkIn) : "–"} />
        <TimeBox label="Left" value={rec?.checkOut ? fmtTime(rec.checkOut) : "–"} />
        <TimeBox label="Worked" value={rec?.checkIn ? fmtDuration(workedMs) : "–"} />
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10" title="Progress of an 8 hour day">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${state === "ON" ? "bg-emerald-500" : "bg-sky-500"}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {state !== "ON" ? (
          <button
            disabled={busy}
            onClick={() => run({ action: "checkin" }, `${d.name} checked in`)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-bold text-white shadow-sm shadow-emerald-600/30 transition hover:bg-emerald-700 active:scale-95 disabled:opacity-60"
          >
            <LogIn aria-hidden className="size-4" /> {state === "LEFT" ? "Back in" : "Check in"}
          </button>
        ) : (
          <button
            disabled={busy}
            onClick={() => run({ action: "checkout" }, `${d.name} checked out`)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-sm font-bold text-white transition hover:bg-slate-700 active:scale-95 disabled:opacity-60 dark:bg-white/15 dark:hover:bg-white/25"
          >
            <LogOut aria-hidden className="size-4" /> Check out
          </button>
        )}
        <button
          onClick={() => setEditing((v) => !v)}
          aria-expanded={editing}
          aria-label={`Edit ${cfg.one} and times`}
          title="Edit details and times"
          className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 active:scale-95 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
        >
          {editing ? <X aria-hidden className="size-4" /> : <Pencil aria-hidden className="size-4" />}
        </button>
      </div>

      {/* This month: active and leave */}
      <div className="mt-4 grid grid-cols-2 gap-2" title="Active = days with a check-in. Leave = earlier days since the 1st (or since this person was added) with no check-in.">
        <div className="rounded-xl bg-emerald-50 px-3 py-2 dark:bg-emerald-500/10">
          <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700/80 dark:text-emerald-300/80">Active days</p>
          <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
            <AnimatedNumber value={activeDays} /> <span className="text-xs font-semibold opacity-70">this month</span>
          </p>
        </div>
        <div className="rounded-xl bg-violet-50 px-3 py-2 dark:bg-violet-500/10">
          <p className="text-[10px] font-bold uppercase tracking-wide text-violet-700/80 dark:text-violet-300/80">Leave</p>
          <p className="text-xl font-extrabold text-violet-700 dark:text-violet-300">
            <AnimatedNumber value={leaveDays} /> <span className="text-xs font-semibold opacity-70">{leaveDays === 1 ? "day" : "days"} off</span>
          </p>
        </div>
      </div>

      {/* Last 7 days */}
      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Last 7 days (hours)</p>
        <div className="flex h-12 items-end gap-1.5">
          {hours.map((h, i) => (
            <div key={days[i]} className="group flex flex-1 flex-col items-center gap-1" title={`${fmtDay(days[i]!)}: ${h ? fmtDuration(h * 3_600_000) : "no record"}`}>
              <div className="flex h-9 w-full items-end overflow-hidden rounded-md bg-slate-100 dark:bg-white/10">
                <div
                  className={`w-full rounded-md transition-[height] duration-700 ease-out ${days[i] === today ? "bg-emerald-500" : "bg-teal-400/80"}`}
                  style={{ height: `${Math.min(100, (h / 10) * 100)}%` }}
                />
              </div>
              <span className="text-[9px] font-semibold text-slate-400">{fmtDay(days[i]!).slice(0, 1)}</span>
            </div>
          ))}
        </div>
      </div>

      {editing && (
        <DoctorEditor
          doctor={d}
          cfg={cfg}
          today={today}
          days={days}
          records={records}
          act={act}
          onDone={() => setEditing(false)}
        />
      )}
    </article>
  );
}

function TimeBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-2 py-2 dark:bg-white/5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-extrabold tabular-nums">{value}</p>
    </div>
  );
}

/* ---------- edit details and times ---------- */

function DoctorEditor({
  doctor: d,
  cfg,
  today,
  days,
  records,
  act,
  onDone,
}: {
  doctor: Doctor;
  cfg: Cfg;
  today: string;
  days: string[];
  records: Attendance[];
  act: (body: Record<string, unknown>, okText?: string) => Promise<boolean>;
  onDone: () => void;
}) {
  const [day, setDay] = useState(today);
  const rec = records.find((r) => r.day === day);
  const [inTime, setInTime] = useState(rec?.checkIn ? hhmm(rec.checkIn) : "");
  const [outTime, setOutTime] = useState(rec?.checkOut ? hhmm(rec.checkOut) : "");

  const pickDay = (next: string) => {
    setDay(next);
    const r = records.find((x) => x.day === next);
    setInTime(r?.checkIn ? hhmm(r.checkIn) : "");
    setOutTime(r?.checkOut ? hhmm(r.checkOut) : "");
  };

  return (
    <div className="fade-up mt-4 space-y-4 border-t border-slate-100 pt-4 dark:border-white/10">
      <div>
        <p className="mb-2 text-sm font-bold">Correct the times</p>
        <div className="grid grid-cols-3 gap-2">
          <Field label="Day">
            <Select
              label="Day"
              value={day}
              onChange={pickDay}
              options={[...days].reverse().map((x) => ({ value: x, label: x === today ? "Today" : fmtDay(x) }))}
            />
          </Field>
          <Field label="Came">
            <input type="time" className={inputCls} value={inTime} onChange={(e) => setInTime(e.target.value)} />
          </Field>
          <Field label="Left">
            <input type="time" className={inputCls} value={outTime} onChange={(e) => setOutTime(e.target.value)} />
          </Field>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            disabled={!inTime}
            onClick={() => act({ action: "setTimes", doctorId: d.id, day, inTime, outTime }, "Times saved")}
            className={`${primaryBtn} px-3 py-2`}
          >
            Save times
          </button>
          {rec && (
            <button
              onClick={() => act({ action: "clearDay", doctorId: d.id, day }, "That day was cleared")}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold transition hover:bg-slate-50 dark:border-white/15 dark:hover:bg-white/10"
            >
              Clear this day
            </button>
          )}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-bold">{cap(cfg.one)} details</p>
        <DoctorForm
          cfg={cfg}
          initial={d}
          submitLabel="Save details"
          onSubmit={async (v) => {
            const ok = await act({ action: "update", doctorId: d.id, ...v }, "Details saved");
            if (ok) onDone();
            return ok;
          }}
        />
        <button
          onClick={() => {
            if (confirm(`Remove ${d.name} from your list? Past attendance stays in the records.`))
              act({ action: "archive", doctorId: d.id }, `${cap(cfg.one)} removed`);
          }}
          className="mt-3 text-sm font-semibold text-rose-600 hover:underline"
        >
          Remove this {cfg.one}
        </button>
      </div>
    </div>
  );
}

function DoctorForm({
  cfg,
  initial,
  submitLabel,
  onSubmit,
}: {
  cfg: Cfg;
  initial?: Doctor;
  submitLabel: string;
  onSubmit: (v: { name: string; specialty: string; qualification: string; phone: string }) => Promise<boolean>;
}) {
  const [v, setV] = useState({
    name: initial?.name ?? "",
    specialty: initial?.specialty ?? "",
    qualification: initial?.qualification ?? "",
    phone: initial?.phone ?? "",
  });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await onSubmit(v);
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <Field label={cfg.name}>
        <input className={inputCls} value={v.name} onChange={set("name")} maxLength={100} required placeholder={cfg.namePh} />
      </Field>
      <Field label={cfg.role}>
        <Combobox
          label={cfg.role}
          value={v.specialty}
          onChange={(x) => setV({ ...v, specialty: x })}
          suggestions={cfg.roles}
          maxLength={60}
          placeholder={cfg.rolePh}
        />
      </Field>
      <Field label={cfg.sub}>
        {cfg.subs.length > 0 ? (
          <Combobox
            label={cfg.sub}
            value={v.qualification}
            onChange={(x) => setV({ ...v, qualification: x })}
            suggestions={cfg.subs}
            maxLength={80}
            placeholder={cfg.subPh}
          />
        ) : (
          <input className={inputCls} value={v.qualification} onChange={set("qualification")} maxLength={80} placeholder={cfg.subPh} />
        )}
      </Field>
      <Field label="Phone (optional)" hint="Kept private. Only your hospital sees it.">
        <input className={inputCls} value={v.phone} onChange={set("phone")} maxLength={20} inputMode="tel" placeholder="9876543210" />
      </Field>
      <div className="sm:col-span-2">
        <button disabled={busy} className={primaryBtn}>
          {busy ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/10" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/10" />
        ))}
      </div>
    </div>
  );
}
