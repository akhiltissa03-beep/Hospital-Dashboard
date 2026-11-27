"use client";

import { hospitalSignIn } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import ProfileFields, { emptyProfile, type ProfileForm } from "./ProfileFields";
import { Field, inputCls, primaryBtn } from "./ui";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileForm>(emptyProfile);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const register = mode === "register";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await hospitalSignIn(mode, register ? { ...profile, email, password } : { email, password });
      if (!result.ok) throw new Error(result.error);
      router.push("/hospital");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_-6px_rgba(7,60,60,0.28)] dark:shadow-[0_10px_28px_-8px_rgba(0,0,0,0.75)] dark:border-white/[0.14] dark:bg-[#18222f] sm:p-7"
    >
      <h1 className="text-xl font-bold sm:text-2xl">
        {register ? "Register your hospital" : "Hospital login"}
      </h1>
      <p className="mb-5 mt-1 text-sm text-slate-500">
        {register
          ? "Create an account so your staff can keep availability up to date for families."
          : "Log in to update beds, blood, ventilators and more."}
      </p>

      <div className="space-y-4">
        {register && <ProfileFields value={profile} onChange={setProfile} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Login email">
            <input
              required
              type="email"
              autoComplete="email"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password" hint={register ? "At least 8 characters" : undefined}>
            <input
              required
              type="password"
              minLength={register ? 8 : undefined}
              autoComplete={register ? "new-password" : "current-password"}
              className={inputCls}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </p>
        )}

        <button disabled={busy} className={`${primaryBtn} w-full`}>
          {busy ? "Please wait…" : register ? "Register hospital" : "Log in"}
        </button>

        <p className="text-center text-sm text-slate-500">
          {register ? (
            <>
              Already registered?{" "}
              <Link href="/hospital/login" className="font-semibold text-teal-600">
                Log in
              </Link>
            </>
          ) : (
            <>
              New hospital?{" "}
              <Link href="/hospital/register" className="font-semibold text-teal-600">
                Register here
              </Link>
            </>
          )}
        </p>
      </div>
    </form>
  );
}
