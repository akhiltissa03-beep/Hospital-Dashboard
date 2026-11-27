"use client";

import { FileText, Plus, TriangleAlert } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { MailBadge, PhoneBadge } from "./Icons";
import {
  APP_LINKS,
  COMPANY,
  SOCIAL,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
  SUPPORT_PHONE_DISPLAY,
} from "@/lib/company";
import { useI18n } from "./I18nProvider";

function Heading({ children }: { children: string }) {
  return <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">{children}</h3>;
}

const linkCls = "text-sm text-slate-700 transition hover:text-teal-600 dark:text-slate-300 dark:hover:text-teal-400";

export default function Footer({ year }: { year: number }) {
  const { t } = useI18n();

  const companyLinks = [
    COMPANY.phone && { href: `tel:${COMPANY.phone}`, label: COMPANY.phone },
    COMPANY.email && { href: `mailto:${COMPANY.email}`, label: COMPANY.email },
    COMPANY.website && {
      href: COMPANY.website.startsWith("http") ? COMPANY.website : `https://${COMPANY.website}`,
      label: COMPANY.website,
    },
  ].filter(Boolean) as { href: string; label: string }[];

  return (
    <footer className="mt-10 border-t border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.5fr_1.1fr_1fr_1fr] lg:px-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3.5">
            <span className="grid size-12 place-items-center rounded-xl bg-teal-700 text-white">
              <Plus aria-hidden className="size-7" strokeWidth={2.5} />
            </span>
            <span className="text-3xl font-semibold tracking-tight text-slate-900">{COMPANY.name}</span>
          </div>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">{t("sub")}</p>
          {(COMPANY.address || companyLinks.length > 0) && (
            <ul className="mt-3 space-y-1.5">
              {COMPANY.address && <li className="text-sm text-slate-600 dark:text-slate-400">{COMPANY.address}</li>}
              {companyLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className={linkCls}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">{t("followUs")}</h3>
            <div className="flex gap-3">
              <SocialButton label="Facebook" href={SOCIAL.facebook} soon={t("comingSoon")}>
                <FacebookIcon />
              </SocialButton>
              <SocialButton label="Instagram" href={SOCIAL.instagram} soon={t("comingSoon")}>
                <InstagramIcon />
              </SocialButton>
              <SocialButton label="YouTube" href={SOCIAL.youtube} soon={t("comingSoon")}>
                <YouTubeIcon />
              </SocialButton>
            </div>
          </div>
        </div>

        {/* Contact us + hospital area */}
        <div>
          {(SUPPORT_PHONE || SUPPORT_EMAIL) && (
            <div>
              <Heading>{t("contactUs")}</Heading>
              <p className="mb-2 text-xs font-medium text-slate-500">{t("supportTeam")}</p>
              <ul className="space-y-2">
                {SUPPORT_PHONE && (
                  <li>
                    <a href={`tel:${SUPPORT_PHONE}`} className={`${linkCls} inline-flex items-center gap-2`}>
                      <PhoneBadge />
                      <b className="tabular-nums" dir="ltr">
                        {SUPPORT_PHONE_DISPLAY}
                      </b>
                    </a>
                  </li>
                )}
                {SUPPORT_EMAIL && (
                  <li>
                    <a href={`mailto:${SUPPORT_EMAIL}`} className={`${linkCls} inline-flex items-center gap-2 break-all`}>
                      <MailBadge />
                      {SUPPORT_EMAIL}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-6">
            <Heading>{t("hospitalLogin")}</Heading>
            <ul className="space-y-2">
              <li>
                <Link href="/hospital/register" className={linkCls}>
                  {t("registerHospital")}
                </Link>
              </li>
              <li>
                <Link href="/hospital/login" className={linkCls}>
                  {t("logIn")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Get the app */}
        <div>
          <div>
            <Heading>{t("getApp")}</Heading>
            <div className="flex flex-col items-start gap-2.5">
              <StoreBadge
                href={APP_LINKS.appStore}
                soon={t("comingSoon")}
                small="Download on the"
                big="App Store"
                icon={<AppleLogo />}
              />
              <StoreBadge
                href={APP_LINKS.playStore}
                soon={t("comingSoon")}
                small="Get it on"
                big="Google Play"
                icon={<PlayLogo />}
              />
            </div>
          </div>
        </div>

        {/* Terms & Conditions */}
        <div>
          <Heading>{t("terms")}</Heading>
          <Link href="/terms" className={`${linkCls} inline-flex items-center gap-2`}>
            <FileText aria-hidden className="size-4 text-teal-600" />
            {t("termsRead")}
          </Link>
        </div>
      </div>

      {/* Important information */}
      <div className="border-t border-amber-200/70 bg-amber-50 dark:border-white/10 dark:bg-amber-500/5">
        <div className="mx-auto flex max-w-7xl gap-3 px-4 py-6 sm:px-6 lg:px-8">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-amber-600" />
          <div>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
              {t("importantInfo")}
            </h3>
            <ul className="list-disc space-y-1 ps-5 text-xs text-amber-900 dark:text-amber-200 sm:text-sm">
              <li>{t("disclaimer")}</li>
              <li>{t("dataSource")}</li>
              <li>{t("publicNoPatients")}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-200 bg-slate-100/70 dark:border-white/10 dark:bg-black/30">
        <div className="mx-auto max-w-7xl px-4 py-5 text-center text-xs sm:px-6 sm:text-sm">
          <p className="text-slate-500 dark:text-slate-400">
            © {year} <b className="font-semibold text-slate-700 dark:text-slate-200">{COMPANY.name}</b>. {t("rights")}
            <span aria-hidden> · </span>
            <Link href="/admin/login" className="transition hover:text-teal-600">
              Staff login
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ---------- Store badges and social buttons ---------- */

const disabledCls = "cursor-not-allowed opacity-90";

function StoreBadge({
  href,
  soon,
  small,
  big,
  icon,
}: {
  href: string;
  soon: string;
  small: string;
  big: string;
  icon: ReactNode;
}) {
  const cls =
    "inline-flex h-12 w-44 items-center gap-3 rounded-xl border border-white/10 bg-slate-900 px-3.5 text-white shadow-sm transition";
  const body = (
    <>
      <span className="grid size-7 shrink-0 place-items-center">{icon}</span>
      <span className="leading-tight">
        <span className="block text-[10px] font-medium opacity-90">{small}</span>
        <span className="block text-[17px] font-semibold tracking-tight">{big}</span>
      </span>
    </>
  );
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${cls} hover:scale-[1.03]`} aria-label={`${small} ${big}`}>
      {body}
    </a>
  ) : (
    <span className={`${cls} ${disabledCls}`} title={soon} aria-disabled="true" aria-label={`${small} ${big} (${soon})`}>
      {body}
    </span>
  );
}

function SocialButton({
  label,
  href,
  soon,
  children,
}: {
  label: string;
  href: string;
  soon: string;
  children: ReactNode;
}) {
  const cls =
    "grid size-11 place-items-center rounded-full bg-slate-100 text-slate-600 transition dark:bg-[#18222f] dark:text-white";
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={`${cls} hover:-translate-y-0.5 hover:shadow-md`}>
      {children}
    </a>
  ) : (
    <span className={`${cls} ${disabledCls}`} title={`${label}: ${soon}`} aria-disabled="true" aria-label={`${label} (${soon})`}>
      {children}
    </span>
  );
}

function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-6">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09ZM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

function PlayLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-6">
      <path fill="#00d3ff" d="M3 2 13 12 3 22Z" />
      <path fill="#00f076" d="M3 2 17.3 8.6 13 12Z" />
      <path fill="#ff3a44" d="M3 22 17.3 15.4 13 12Z" />
      <path fill="#ffd500" d="M17.3 8.6 21.4 10.9Q22.4 12 21.4 13.1L17.3 15.4 13 12Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-6">
      <path d="M14 8h3V4.5h-3.2C10.8 4.5 9.5 6.3 9.5 8.8V11H7v3.5h2.5V22H13v-7.5h2.7l.5-3.5H13V9.2c0-.7.3-1.2 1-1.2Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="size-6">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-7">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.3 5 12 5 12 5s-6.3 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2C2 8.76 2 12 2 12s0 3.24.4 4.8a2.5 2.5 0 0 0 1.76 1.77C5.7 19 12 19 12 19s6.3 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  );
}
