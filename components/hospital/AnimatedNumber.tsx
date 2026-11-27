"use client";

import { useEffect, useRef, useState } from "react";

/** A number that counts up (or down) to its value. Shows the value at once when motion is reduced. */
export default function AnimatedNumber({ value, duration = 800 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(0);
  const last = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = last.current;
    if (from === value) return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = reduce ? 1 : Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out
      const n = Math.round(from + (value - from) * eased);
      last.current = n;
      setShown(n);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <span className="tabular-nums">{shown}</span>;
}
