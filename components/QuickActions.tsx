"use client";
import { Icon, type IconName } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * QUICK ACTIONS: three to five things done many times a day
 * Round buttons with their word under them; the first is filled.
 * ───────────────────────────────────────────────────────── */
export type QuickAction = { key: string; label: string; icon: IconName };
const DEFAULT_ACTIONS: QuickAction[] = [
  { key: "send", label: "Send", icon: "external" },
  { key: "request", label: "Request", icon: "download" },
  { key: "top-up", label: "Top up", icon: "plus" },
  { key: "qr", label: "QR code", icon: "qr" },
];
export default function QuickActions({ actions = DEFAULT_ACTIONS, onAction, className = "" }: { actions?: QuickAction[]; onAction?: (key: string) => void; className?: string }) {
  return (
    <div className={`flex justify-between gap-2 ${className}`}>
      {actions.map((a, i) => (
        <button key={a.key} type="button" onClick={() => onAction?.(a.key)} className="group flex min-w-0 flex-1 flex-col items-center gap-2 text-caption font-medium text-ink">
          <span className={`flex size-12 items-center justify-center rounded-full transition-colors duration-150 ${i === 0 ? "bg-ink text-canvas group-hover:opacity-90" : "bg-inset text-ink group-hover:bg-hover-2"}`}>
            <Icon name={a.icon} size={20} strokeWidth={1.8} />
          </span>
          <span className="max-w-full truncate">{a.label}</span>
        </button>
      ))}
    </div>
  );
}
