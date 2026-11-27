"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useRef } from "react";
import { useI18n } from "../I18nProvider";

/**
 * "Showing 20 of 1,000,000" plus a Load more button. The next page also loads by itself when this
 * block scrolls into view, so long lists feel endless without ever loading everything at once.
 */
export default function ResultsFooter({
  shown,
  total,
  capped = false,
  hasMore,
  loading,
  onMore,
}: {
  shown: number;
  total: number;
  capped?: boolean;
  hasMore: boolean;
  loading: boolean;
  onMore: () => void;
}) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const more = useRef(onMore);
  useEffect(() => {
    more.current = onMore;
  });

  useEffect(() => {
    const el = box.current;
    if (!el || !hasMore || loading || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((e) => e[0]?.isIntersecting && more.current(), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loading, shown]);

  if (shown === 0) return null;
  return (
    <div ref={box} className="mt-6 flex flex-col items-center gap-3">
      <p className="text-xs font-medium text-slate-500">
        {t("showingCount", { n: shown.toLocaleString(), total: Math.max(total, shown).toLocaleString() + (capped ? "+" : "") })}
      </p>
      {hasMore && (
        <button
          type="button"
          onClick={onMore}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 shadow-xs transition hover:bg-slate-50 disabled:opacity-60"
        >
          {loading && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
          {t("loadMore")}
        </button>
      )}
    </div>
  );
}
