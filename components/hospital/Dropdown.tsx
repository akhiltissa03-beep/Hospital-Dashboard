"use client";

import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { inputCls } from "./ui";

/**
 * Styled dropdowns for the portal (the browser's own list looks different on every device, opens in odd
 * places and ignores dark mode). The list opens under the field, flips upwards when there is no room, is
 * never clipped by a card, and works with the keyboard (arrows, Enter, Escape, typing a letter).
 */

export interface Option {
  value: string;
  label: string;
  /** small grey text on the right, e.g. "3 available" */
  hint?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface Place {
  left: number;
  width: number;
  top: number;
  maxHeight: number;
}

/** Where to draw the list: under the anchor, or above it when the space below is too small. */
function usePlace(anchor: RefObject<HTMLElement | null>, open: boolean) {
  const [place, setPlace] = useState<Place | null>(null);

  const measure = useCallback(() => {
    const el = anchor.current;
    if (!el) return;
    // Near the bottom of the screen? Scroll the page a little so the list has room below the field.
    const room = window.innerHeight - el.getBoundingClientRect().bottom - 12;
    if (room < 190) window.scrollBy({ top: 200 - room, behavior: "smooth" });
    const r = el.getBoundingClientRect();
    const below = window.innerHeight - r.bottom - 12;
    // Always under the field. The list gets the room that is left (at least a few rows).
    setPlace({
      left: r.left,
      width: r.width,
      top: r.bottom + 6,
      maxHeight: Math.max(150, Math.min(288, below)),
    });
  }, [anchor]);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true); // follows the field when the page or a card scrolls
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, measure]);

  return { place: open ? place : null, measure };
}

/** Closes when the pointer goes down anywhere outside the field and the list. */
function useOutside(open: boolean, refs: RefObject<HTMLElement | null>[], close: () => void) {
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (refs.some((r) => r.current?.contains(t))) return;
      close();
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("touchstart", down);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("touchstart", down);
    };
    // refs are stable objects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, close]);
}

function List({
  id,
  place,
  listRef,
  options,
  active,
  selected,
  onPick,
  onHover,
}: {
  id: string;
  place: Place;
  listRef: RefObject<HTMLDivElement | null>;
  options: Option[];
  active: number;
  selected: string | null;
  onPick: (o: Option) => void;
  onHover: (i: number) => void;
}) {
  // keep the highlighted option in view while moving with the arrow keys
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, listRef]);

  return createPortal(
    <div
      ref={listRef}
      id={id}
      role="listbox"
      style={{ position: "fixed", left: place.left, width: place.width, top: place.top, maxHeight: place.maxHeight }}
      className="dd-in z-[70] overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-2xl shadow-slate-900/15 dark:border-white/10 dark:bg-[#1b2735] dark:shadow-black/50"
    >
      {options.map((o, i) => {
        const isSel = o.value === selected;
        return (
          <div
            key={o.value + i}
            data-i={i}
            id={`${id}-${i}`}
            role="option"
            aria-selected={isSel}
            aria-disabled={o.disabled}
            // mouse down must not take the focus away from the field
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => !o.disabled && onPick(o)}
            onMouseEnter={() => !o.disabled && onHover(i)}
            className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
              o.disabled
                ? "cursor-not-allowed text-slate-400 opacity-60"
                : i === active
                  ? "bg-teal-50 text-slate-900 dark:bg-white/10 dark:text-white"
                  : "text-slate-700 dark:text-slate-200"
            } ${isSel ? "font-semibold" : ""}`}
          >
            {o.icon && <span className="grid size-5 shrink-0 place-items-center text-slate-500 dark:text-slate-300">{o.icon}</span>}
            <span className="min-w-0 flex-1 truncate">{o.label}</span>
            {o.hint && <span className="shrink-0 text-xs text-slate-400">{o.hint}</span>}
            {isSel && <Check aria-hidden className="size-4 shrink-0 text-teal-600 dark:text-teal-300" />}
          </div>
        );
      })}
    </div>,
    document.body,
  );
}

/* ---------------------------------------------------------------- Select */

/** Pick one option from a list. */
export function Select({
  value,
  onChange,
  options,
  label,
  placeholder = "Choose…",
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  /** accessible name */
  label: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const { place, measure } = usePlace(trigger, open);

  const close = useCallback(() => setOpen(false), []);
  useOutside(open, [trigger, listRef], close);

  const current = options.find((o) => o.value === value);
  const firstEnabled = (from: number, step: 1 | -1) => {
    for (let i = from; i >= 0 && i < options.length; i += step) if (!options[i]!.disabled) return i;
    return -1;
  };

  const show = () => {
    if (disabled) return;
    const at = options.findIndex((o) => o.value === value && !o.disabled);
    setActive(at >= 0 ? at : Math.max(firstEnabled(0, 1), 0));
    measure();
    setOpen(true);
  };
  const pick = (o: Option) => {
    onChange(o.value);
    setOpen(false);
    trigger.current?.focus();
  };
  const move = (step: 1 | -1) => {
    const n = firstEnabled(active + step, step);
    if (n >= 0) setActive(n);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      move(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(Math.max(firstEnabled(0, 1), 0));
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(Math.max(firstEnabled(options.length - 1, -1), 0));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const o = options[active];
      if (o && !o.disabled) pick(o);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      close();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      // typing a letter jumps to the next option that starts with it
      const now = Date.now();
      typed.current.text = now - typed.current.at > 700 ? e.key.toLowerCase() : typed.current.text + e.key.toLowerCase();
      typed.current.at = now;
      const n = options.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(typed.current.text));
      if (n >= 0) setActive(n);
    }
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKey}
        className={`${inputCls} flex items-center justify-between gap-2 text-start disabled:opacity-60 ${open ? "border-teal-500 ring-2 ring-teal-500/20" : ""}`}
      >
        <span className={`flex min-w-0 items-center gap-2 ${current ? "" : "text-slate-400"}`}>
          {current?.icon && <span className="grid size-5 shrink-0 place-items-center text-slate-500 dark:text-slate-300">{current.icon}</span>}
          <span className="truncate">{current ? current.label : placeholder}</span>
          {current?.hint && <span className="shrink-0 text-xs text-slate-400">{current.hint}</span>}
        </span>
        <ChevronDown aria-hidden className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && place && (
        <List id={id} place={place} listRef={listRef} options={options} active={active} selected={value} onPick={pick} onHover={setActive} />
      )}
    </>
  );
}

/* -------------------------------------------------------------- Combobox */

/** A text field with a list of suggestions. Anything can still be typed. */
export function Combobox({
  value,
  onChange,
  suggestions,
  placeholder,
  maxLength,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  suggestions: string[];
  placeholder?: string;
  maxLength?: number;
  label: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { place, measure } = usePlace(box, open);

  const close = useCallback(() => {
    setOpen(false);
    setActive(-1);
  }, []);
  useOutside(open, [box, listRef], close);

  // Narrow the list while typing. Once the text is exactly one suggestion, show all again.
  const q = value.trim().toLowerCase();
  const exact = suggestions.some((s) => s.toLowerCase() === q);
  const shown: Option[] = (q && !exact ? suggestions.filter((s) => s.toLowerCase().includes(q)) : suggestions).map((s) => ({ value: s, label: s }));

  const show = () => {
    measure();
    setOpen(true);
  };
  const pick = (o: Option) => {
    onChange(o.value);
    close();
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) show();
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (e.key === "ArrowUp" && open) {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && open && active >= 0 && shown[active]) {
      e.preventDefault(); // choose the highlighted suggestion instead of submitting the form
      pick(shown[active]!);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      close();
    }
  };

  return (
    <>
      <div ref={box} className="relative">
        <input
          role="combobox"
          aria-label={label}
          aria-autocomplete="list"
          aria-expanded={open && shown.length > 0}
          aria-controls={id}
          aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
          className={`${inputCls} pe-10`}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          autoComplete="off"
          onChange={(e) => {
            onChange(e.target.value);
            setActive(-1);
            if (!open) show();
          }}
          onFocus={show}
          onKeyDown={onKey}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Show suggestions"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => (open ? close() : show())}
          className="absolute end-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 dark:hover:bg-white/10"
        >
          <ChevronDown aria-hidden className={`size-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      {open && place && shown.length > 0 && (
        <List id={id} place={place} listRef={listRef} options={shown} active={active} selected={exact ? suggestions.find((s) => s.toLowerCase() === q)! : null} onPick={pick} onHover={setActive} />
      )}
    </>
  );
}
