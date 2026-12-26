"use client";
import { useId, useState, type ReactNode } from "react";
import { FormicMark } from "./brand";
import { Icon } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * BANK CARDS: a stack of payment cards, one in front
 * The others show their top edge behind it; press one and it
 * comes to the front. Never a full number: the last four only.
 * The band on the edge is tibeb, the woven border of an
 * Ethiopian dress, drawn in the card's own ink.
 * ───────────────────────────────────────────────────────── */
export type BankCardTone = "ink" | "plain" | "bright";
export type BankCard = { id: string; name: string; holder: string; last4: string; expires: string; tone?: BankCardTone; /** a short state: "Active", "Frozen" */ status?: string };
const TONES: Record<BankCardTone, string> = { ink: "fill-ink", plain: "bg-surface text-ink", bright: "fill-bright" };
const DEFAULT_CARDS: BankCard[] = [
  { id: "shop", name: "Shop", holder: "Hana Tesfaye", last4: "4471", expires: "09/29", tone: "ink", status: "Active" },
  { id: "online", name: "Online", holder: "Hana Tesfaye", last4: "2086", expires: "03/28", tone: "plain", status: "Active" },
];

function Tibeb() {
  const id = useId();
  return (
    <svg aria-hidden="true" className="absolute inset-y-0 right-0 h-full w-14 text-ink" preserveAspectRatio="none">
      <defs>
        <pattern id={id} width="56" height="28" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.25">
            <path d="M28 1 41 14 28 27 15 14Z" opacity="0.55" />
            <path d="M28 7.5 34.5 14 28 20.5 21.5 14Z" fill="currentColor" stroke="none" opacity="0.8" />
            <path d="M8 0V28M48 0V28" opacity="0.4" />
            <path d="M8 0 15 14 8 28M48 0 41 14 48 28" opacity="0.28" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export default function BankCards({ cards = DEFAULT_CARDS, active, onPick, mark = <FormicMark size={20} />, className = "" }: {
  cards?: BankCard[];
  /** the bank's own mark, about 20px, in the card's ink */
  mark?: ReactNode;
  /** id of the card in front; leave it out and the stack keeps its own */
  active?: string;
  onPick?: (id: string) => void;
  className?: string;
}) {
  const [own, setOwn] = useState(cards[0]?.id);
  const front = Math.max(0, cards.findIndex((c) => c.id === (active ?? own)));
  const peek = 42; // enough to read a card's name behind the front one, and to press it
  return (
    <div role="group" aria-label="Your cards" className={`relative w-full ${className}`} style={{ paddingTop: peek * (cards.length - 1) }}>
      {/* holds the height: the front card's own shape */}
      <div className="aspect-[1.62]" />
      {cards.map((card, i) => {
        const back = (i - front + cards.length) % cards.length;
        return (
          <button
            key={card.id}
            type="button"
            aria-pressed={back === 0}
            aria-label={`${card.name} card ending in ${card.last4}, valid to ${card.expires}${card.status ? `, ${card.status}` : ""}`}
            onClick={() => { const next = back === 0 ? cards[(front + 1) % cards.length].id : card.id; setOwn(next); onPick?.(next); }}
            className={`absolute inset-x-0 bottom-0 aspect-[1.62] origin-top overflow-hidden rounded-md text-left shadow-hairline ${TONES[card.tone ?? "ink"]}`}
            style={{
              zIndex: cards.length - back,
              transform: `translateY(${-peek * back}px) scale(${1 - back * 0.05})`,
              transition: "transform var(--duration-slow) var(--ease-move)",
            }}
          >
            {/* a glow of the brand from the far corner, so a dark card is not a flat black box */}
            {card.tone !== "bright" && <span aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(90% 120% at 100% 100%, color-mix(in srgb, var(--bright) 46%, transparent), transparent 72%)" }} />}
            <Tibeb />
            <span className="relative flex h-full flex-col justify-between p-5 pt-4 pr-18">
              <span className="flex items-center gap-2 text-lead font-medium text-ink">{mark}{card.name}</span>
              <span className="flex items-center gap-3 text-ink-2">
                <span aria-hidden className="grid h-7 w-9.5 grid-cols-3 gap-px overflow-hidden rounded-sm bg-ink-3 p-px">
                  {Array.from({ length: 6 }, (_, n) => <span key={n} className="bg-hover-2" />)}
                </span>
                <span className="rotate-90"><Icon name="wifi" size={18} strokeWidth={2} /></span>
              </span>
              <span className="flex items-end justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-title text-ink tabular-nums">•••• {card.last4}</span>
                  <span className="mt-0.5 block truncate text-caption text-ink-2">{card.holder}</span>
                </span>
                <span className="shrink-0 text-body text-ink-2 tabular-nums">{card.expires}</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
