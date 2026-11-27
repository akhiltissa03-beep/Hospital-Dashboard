import type { Messages } from "./en";

export type { Messages };
export type MessageKey = keyof Messages;

/** Top 20 languages for India. `name` is shown in its own script in the selector. */
export const LANGUAGES = [
  { code: "en", name: "English", rtl: false },
  { code: "hi", name: "हिन्दी", rtl: false },
  { code: "bn", name: "বাংলা", rtl: false },
  { code: "mr", name: "मराठी", rtl: false },
  { code: "te", name: "తెలుగు", rtl: false },
  { code: "ta", name: "தமிழ்", rtl: false },
  { code: "gu", name: "ગુજરાતી", rtl: false },
  { code: "ur", name: "اردو", rtl: true },
  { code: "kn", name: "ಕನ್ನಡ", rtl: false },
  { code: "or", name: "ଓଡ଼ିଆ", rtl: false },
  { code: "ml", name: "മലയാളം", rtl: false },
  { code: "pa", name: "ਪੰਜਾਬੀ", rtl: false },
  { code: "as", name: "অসমীয়া", rtl: false },
  { code: "mai", name: "मैथिली", rtl: false },
  { code: "bho", name: "भोजपुरी", rtl: false },
  { code: "ne", name: "नेपाली", rtl: false },
  { code: "kok", name: "कोंकणी", rtl: false },
  { code: "sd", name: "سنڌي", rtl: true },
  { code: "doi", name: "डोगरी", rtl: false },
  { code: "ks", name: "کٲشُر", rtl: true },
] as const;

export type Lang = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANG: Lang = "en";
export const LANG_COOKIE = "ll_lang";

export const isLang = (v: unknown): v is Lang => LANGUAGES.some((l) => l.code === v);

export const isRtl = (lang: Lang) => LANGUAGES.find((l) => l.code === lang)?.rtl ?? false;

/** Each language is its own chunk, so visitors only download the one they use. */
const loaders: Record<Lang, () => Promise<{ default: Messages }>> = {
  en: () => import("./en"),
  hi: () => import("./hi"),
  bn: () => import("./bn"),
  mr: () => import("./mr"),
  te: () => import("./te"),
  ta: () => import("./ta"),
  gu: () => import("./gu"),
  ur: () => import("./ur"),
  kn: () => import("./kn"),
  or: () => import("./or"),
  ml: () => import("./ml"),
  pa: () => import("./pa"),
  as: () => import("./as"),
  mai: () => import("./mai"),
  bho: () => import("./bho"),
  ne: () => import("./ne"),
  kok: () => import("./kok"),
  sd: () => import("./sd"),
  doi: () => import("./doi"),
  ks: () => import("./ks"),
};

export async function loadMessages(lang: Lang): Promise<Messages> {
  return (await loaders[lang]()).default;
}

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}
