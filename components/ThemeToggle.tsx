"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const KEY = "ll_theme";

/** Current theme and a function to flip it. Shared by the header menu and the stand-alone toggle. */
export function useDarkMode(): [boolean, () => void] {
  const [dark, setDark] = useState(false);

  // Read the theme the startup script already applied
  useEffect(() => {
    const id = setTimeout(() => setDark(document.documentElement.classList.contains("dark")), 0);
    return () => clearTimeout(id);
  }, []);

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(KEY, next ? "dark" : "light");
    } catch {
      // storage unavailable: the choice just lasts for this visit
    }
    setDark(next);
  };

  return [dark, toggle];
}

/**
 * Stand-alone light / dark button (used on the hospital portal and admin pages).
 * The choice is saved in this browser and applied before the page paints
 * (see the inline script in app/layout.tsx), so there is no flash.
 * Labels are passed in because those pages have no language provider.
 */
export default function ThemeToggle({
  darkLabel = "Dark mode",
  lightLabel = "Light mode",
}: {
  darkLabel?: string;
  lightLabel?: string;
}) {
  const [dark, toggle] = useDarkMode();
  const label = dark ? lightLabel : darkLabel;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      aria-pressed={dark}
      className="grid size-9 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
    >
      {dark ? <Sun aria-hidden className="size-[18px]" /> : <Moon aria-hidden className="size-[18px]" />}
    </button>
  );
}
