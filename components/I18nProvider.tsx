"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import en from "@/lib/i18n/en";
import {
  LANG_COOKIE,
  interpolate,
  isRtl,
  loadMessages,
  type Lang,
  type MessageKey,
  type Messages,
} from "@/lib/i18n";

interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
}

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({
  initialLang,
  initialMessages,
  children,
}: {
  initialLang: Lang;
  initialMessages: Messages;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState(initialLang);
  const [msgs, setMsgs] = useState(initialMessages);

  // Keep <html lang> and text direction in sync (Urdu, Sindhi and Kashmiri are right-to-left).
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback(async (l: Lang) => {
    const m = await loadMessages(l);
    setMsgs(m);
    setLangState(l);
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  }, []);

  const value = useMemo<I18n>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => interpolate(msgs[key] ?? en[key], vars),
    }),
    [lang, msgs, setLang],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n must be used inside <I18nProvider>");
  return v;
}
