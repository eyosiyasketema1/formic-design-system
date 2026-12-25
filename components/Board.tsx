"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import DropdownMenu from "./DropdownMenu";
import { AvatarGroup, Badge, Icon, IconButton, Progress, type AvatarPerson, type BadgeTone } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * BOARD: work in columns, by where it stands
 * Each column is a stage, each card one thing that moves through
 * them. A card moves from its own menu ("Move to …"), so it works
 * from a keyboard and a phone; the change is announced. The one card
 * that matters now takes `lead` and the bright fill; one per board.
 *
 * Columns scroll sideways inside the board's own box when they do not
 * fit. For a list to sort and filter use DataTable.
 * ───────────────────────────────────────────────────────── */
export type BoardCard = { id: string; title: string; detail?: string; badge?: string; badgeTone?: BadgeTone; /** 0 to 100 */ progress?: number; people?: AvatarPerson[]; lead?: boolean; /** one button at the card's foot, e.g. Assign */ action?: ReactNode };
export type BoardColumn = { key: string; title: string; cards: BoardCard[]; /** how many there are when only some are shown ("23" beside the latest three) */ count?: number };
const DEFAULT_COLUMNS: BoardColumn[] = [
  { key: "next", title: "Next", cards: [
    { id: "1", title: "Annual report cover", detail: "Blue Nile Trust", people: [{ name: "Hana Mulugeta" }] },
    { id: "2", title: "Menu board screens", detail: "Sunrise Coffee", badge: "Due Friday", people: [{ name: "Yonas Alemu" }] },
  ] },
  { key: "doing", title: "Doing", cards: [
    { id: "3", title: "Checkout redesign", detail: "Northwind Bank", badge: "2 days late", badgeTone: "red", progress: 72, lead: true, people: [{ name: "Sara Bekele" }, { name: "Yonas Alemu" }] },
    { id: "4", title: "Label system", detail: "Abay Creamery", progress: 40, people: [{ name: "Hana Mulugeta" }] },
  ] },
  { key: "review", title: "With the client", cards: [{ id: "5", title: "Booking flow", detail: "Air Lalibela", badge: "Waiting", badgeTone: "orange", people: [{ name: "Sara Bekele" }] }] },
  { key: "done", title: "Done", cards: [{ id: "6", title: "Brand guide", detail: "Abay Creamery", badge: "Sent", badgeTone: "green", people: [{ name: "Hana Mulugeta" }] }] },
];

export default function Board({ columns, defaultColumns = DEFAULT_COLUMNS, onMove, onOpen, className = "" }: {
  /** controlled columns; omit to let the board keep its own */
  columns?: BoardColumn[];
  defaultColumns?: BoardColumn[];
  /** return false to refuse: the card stays and nothing is announced */
  onMove?: (card: string, to: string) => void | false;
  /** opens a card's page; without it the title is plain text */
  onOpen?: (card: string) => void;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultColumns);
  const [said, setSaid] = useState("");
  const cols = columns ?? own;
  /* the card is drawn again in its new column, so the keyboard's place is put back on it */
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef<string | null>(null);
  useEffect(() => {
    if (!moved.current) return;
    root.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(moved.current)}"] [aria-haspopup]`)?.focus();
    moved.current = null;
  }, [cols]);
  const move = (card: BoardCard, to: string) => {
    if (onMove?.(card.id, to) === false) return;
    if (!columns) setOwn((all) => all.map((c) => ({ ...c, cards: c.key === to ? [card, ...c.cards.filter((x) => x.id !== card.id)] : c.cards.filter((x) => x.id !== card.id) })));
    moved.current = card.id;
    setSaid(`${card.title} moved to ${cols.find((c) => c.key === to)?.title}`);
  };
  return (
    <div ref={root} className={`w-full min-w-0 overflow-x-auto ${className}`}>
      <div className="grid gap-3.5 pt-1.5" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(calc(var(--spacing) * 58), 1fr))` }}>
        {cols.map((col) => (
          <section key={col.key} aria-label={`${col.title}, ${col.count ?? col.cards.length}`} className="flex min-w-0 flex-col gap-2.5">
            <h3 className="flex items-center gap-2 px-1 text-body font-medium text-ink">{col.title}<span className="text-caption text-ink-3 tabular-nums">{col.count ?? col.cards.length}</span></h3>
            {col.cards.length === 0 && <p className="rounded-card border border-dashed border-line-strong px-4 py-6 text-center text-body text-ink-2">Nothing here</p>}
            {col.cards.map((card) => (
              <article key={card.id} data-card={card.id} className={`flex min-w-0 flex-col gap-3 rounded-card bg-surface p-4 shadow-card ${card.lead ? "fill-bright" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {onOpen
                      ? <button type="button" onClick={() => onOpen(card.id)} className="line-clamp-2 max-w-full rounded-sm text-left text-body font-medium text-ink hover:underline">{card.title}</button>
                      : <p className="line-clamp-2 text-body font-medium text-ink">{card.title}</p>}
                    {card.detail && <p className="line-clamp-2 text-body text-ink-2">{card.detail}</p>}
                  </div>
                  <DropdownMenu align="end" menuWidth={200} items={cols.filter((c) => c.key !== col.key).map((c) => ({ key: c.key, label: `Move to ${c.title}` }))} onSelect={(to) => move(card, to)}>
                    <IconButton label={`Move ${card.title}`} size="xs" className="shrink-0 text-ink-2 hover:bg-hover hover:text-ink"><Icon name="ellipsis" size={16} strokeWidth={2} /></IconButton>
                  </DropdownMenu>
                </div>
                {card.progress !== undefined && <Progress value={card.progress} label={`${card.title}, done`} />}
                {(card.badge || card.people) && (
                  <div className="flex items-center justify-between gap-2">
                    {card.badge ? <Badge tone={card.badgeTone ?? "neutral"}>{card.badge}</Badge> : <span />}
                    {card.people && <AvatarGroup people={card.people} size="sm" max={3} ring="surface" />}
                  </div>
                )}
                {card.action}
              </article>
            ))}
          </section>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">{said}</p>
    </div>
  );
}
