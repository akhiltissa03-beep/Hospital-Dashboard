import type { ReactNode } from "react";

/** A solid teal circle with a white icon: used for every phone / email link so they look the same. */
function Badge({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-grid size-7 shrink-0 place-items-center rounded-full bg-teal-600 text-white shadow-sm ${className}`}
    >
      {children}
    </span>
  );
}

export function PhoneBadge({ className }: { className?: string }) {
  return (
    <Badge className={className}>
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
        <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.6 21 3 13.4 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.22 2.2Z" />
      </svg>
    </Badge>
  );
}

export function MailBadge({ className }: { className?: string }) {
  return (
    <Badge className={className}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="size-4">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3.5 7 8.5 6 8.5-6" />
      </svg>
    </Badge>
  );
}
