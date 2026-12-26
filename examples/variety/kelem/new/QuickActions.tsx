"use client";
import { Icon, type IconName } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * QUICK ACTIONS: three to five things done many times a day
 * Round ink buttons with their word under them.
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
      {actions.map((a) => (
        <button key={a.key} type="button" onClick={() => onAction?.(a.key)} className="group flex min-w-0 flex-1 flex-col items-center gap-2 text-caption font-medium text-ink">
          <span className={`flex size-12 items-center justify-center rounded-full bg-ink text-canvas transition-opacity duration-150 group-hover:opacity-85`}>
            <Icon name={a.icon} size={20} strokeWidth={1.8} />
          </span>
          <span className="max-w-full truncate">{a.label}</span>
        </button>
      ))}
    </div>
  );
}
