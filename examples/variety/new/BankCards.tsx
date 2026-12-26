"use client";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { FormicMark } from "./brand";
/* ─────────────────────────────────────────────────────────
 * BANK CARDS: a stack of payment cards, one in front
 * Drawn as the object in your hand: the true proportions and
 * corners of a bank card (85.6 by 54 mm), a gold chip with its
 * contacts, the contactless mark, a raised number and name, and a
 * finish (matte black, brushed silver, or your brand's colour).
 * Everything on it is sized from the card's width, so a small card
 * is the same card, smaller.
 * The others show their top edge behind it; press one and it comes
 * to the front. The number shows its last four digits only. The
 * network is made up: put your own licensed mark in `network`.
 * The band is tibeb, the woven border of an Ethiopian dress,
 * printed in gloss over the finish.
 * ───────────────────────────────────────────────────────── */
export type BankCardFinish = "black" | "silver" | "brand";
export type BankCard = { id: string; name: string; holder: string; last4: string; expires: string; finish?: BankCardFinish; /** a short state: "Active", "Frozen" */ status?: string };
/* A card is an object, so its paint is the same in light and dark. */
const FINISH: Record<BankCardFinish, { paint: string; ink: string; raised: string; dark: boolean }> = {
  black: {
    paint: "linear-gradient(118deg, oklch(0.31 0.012 285) 0%, oklch(0.2 0.01 285) 34%, oklch(0.25 0.012 285) 52%, oklch(0.16 0.008 285) 100%)",
    ink: "oklch(0.95 0.004 285)", raised: "0 1px 0 oklch(0 0 0 / 0.75), 0 -0.5px 0 oklch(1 0 0 / 0.35)", dark: true,
  },
  silver: {
    paint: "linear-gradient(112deg, oklch(0.86 0.006 285) 0%, oklch(0.96 0.003 285) 26%, oklch(0.8 0.008 285) 50%, oklch(0.93 0.004 285) 72%, oklch(0.82 0.008 285) 100%)",
    ink: "oklch(0.24 0.012 285)", raised: "0 1px 0 oklch(1 0 0 / 0.85), 0 -0.5px 0 oklch(0 0 0 / 0.25)", dark: false,
  },
  brand: {
    paint: "linear-gradient(118deg, color-mix(in oklab, var(--bright) 72%, black) 0%, color-mix(in oklab, var(--bright) 42%, black) 45%, color-mix(in oklab, var(--bright) 56%, black) 62%, color-mix(in oklab, var(--bright) 30%, black) 100%)",
    ink: "oklch(0.97 0.004 285)", raised: "0 1px 0 oklch(0 0 0 / 0.6), 0 -0.5px 0 oklch(1 0 0 / 0.4)", dark: true,
  },
};
const DEFAULT_CARDS: BankCard[] = [
  { id: "shop", name: "Shop", holder: "Hana Tesfaye", last4: "4471", expires: "09/29", finish: "black", status: "Active" },
  { id: "online", name: "Online", holder: "Hana Tesfaye", last4: "2086", expires: "03/28", finish: "silver", status: "Active" },
];

/** the material: fine grain for a matte card, long strokes for brushed metal, and the woven band in gloss */
function Surface({ brushed }: { brushed: boolean }) {
  const id = useId();
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full">
      <defs>
        <filter id={`${id}n`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={brushed ? "0.006 1.1" : "0.9"} numOctaves={brushed ? 2 : 3} seed="4" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0.9 0.9 0 0 -0.55" />
        </filter>
        <pattern id={`${id}t`} width="44" height="22" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M22 1 32 11 22 21 12 11Z" />
            <path d="M22 6 27 11 22 16 17 11Z" fill="currentColor" stroke="none" />
            <path d="M5 0V22M39 0V22" />
            <path d="M5 0 11 11 5 22M39 0 33 11 39 22" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" filter={`url(#${id}n)`} opacity={brushed ? 0.3 : 0.16} />
      <svg x="100%" width="1" height="100%" overflow="visible"><rect x="-88" width="88" height="100%" fill={`url(#${id}t)`} opacity={brushed ? 0.13 : 0.1} /></svg>
    </svg>
  );
}

/** the gold contact plate */
function Chip() {
  const id = useId();
  const cuts = "M0 12.5H15M0 25.5H15M35 12.5H50M35 25.5H50M25 0V9M25 29V38M15 9.5V28.5M35 9.5V28.5M15 14.5C15 11 17 9 20.5 9H29.5C33 9 35 11 35 14.5V23.5C35 27 33 29 29.5 29H20.5C17 29 15 27 15 23.5Z";
  return (
    <svg aria-hidden="true" viewBox="0 0 50 38" className="block w-full">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(0.93 0.07 92)" /><stop offset="0.38" stopColor="oklch(0.79 0.1 86)" />
          <stop offset="0.55" stopColor="oklch(0.9 0.08 92)" /><stop offset="1" stopColor="oklch(0.66 0.1 78)" />
        </linearGradient>
        <clipPath id={`${id}c`}><rect x="0.5" y="0.5" width="49" height="37" rx="6.5" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`} fill="none">
        <rect width="50" height="38" fill={`url(#${id})`} />
        <path d={cuts} stroke="oklch(0.97 0.05 95 / 0.8)" strokeWidth="1.1" transform="translate(0.7 0.8)" />
        <path d={cuts} stroke="oklch(0.42 0.07 75)" strokeWidth="1.1" />
      </g>
      <rect x="0.5" y="0.5" width="49" height="37" rx="6.5" fill="none" stroke="oklch(0.45 0.07 75 / 0.7)" />
    </svg>
  );
}
const Contactless = () => (
  <svg aria-hidden="true" viewBox="0 0 24 28" className="block w-full" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
    <path d="M4 10.5C5.4 12.8 5.4 15.2 4 17.5M9 7.5C11.6 11.6 11.6 16.4 9 20.5M14 4.5C17.9 10.4 17.9 17.6 14 23.5M19 1.5C24.2 9.2 24.2 18.8 19 26.5" />
  </svg>
);
/** a made-up network, so no real one is ever implied */
const Zuria = () => (
  <span className="flex items-center" style={{ gap: "1.4cqw" }}>
    <svg aria-hidden="true" viewBox="0 0 32 32" style={{ width: "7.5cqw" }} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round">
      <path d="M16 2 23 9 16 16 9 9ZM16 16 23 23 16 30 9 23ZM9 9 16 16 9 23 2 16ZM23 9 30 16 23 23 16 16Z" />
    </svg>
    <span className="font-semibold tracking-tight" style={{ fontSize: "max(var(--text-caption), 4.6cqw)", lineHeight: 1 }}>zuria</span>
  </span>
);

const at = (left: number, top: number): CSSProperties => ({ position: "absolute", left: `${left}%`, top: `${top}%` });

export default function BankCards({ cards = DEFAULT_CARDS, active, onPick, bank = "Formic", mark = <FormicMark size={20} />, network = <Zuria />, className = "" }: {
  cards?: BankCard[];
  /** the bank's name, printed at the top */
  bank?: string;
  /** the bank's own mark, about 24px */
  mark?: ReactNode;
  /** the payment network's mark, bottom right; made up unless you pass one you may use */
  network?: ReactNode;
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
      <div className="aspect-[1.586]" />
      {cards.map((card, i) => {
        const back = (i - front + cards.length) % cards.length;
        const { paint, ink, raised, dark } = FINISH[card.finish ?? "black"];
        return (
          <button
            key={card.id}
            type="button"
            aria-pressed={back === 0}
            aria-label={`${card.name} card ending in ${card.last4}, valid to ${card.expires}${card.status ? `, ${card.status}` : ""}`}
            onClick={() => { const next = back === 0 ? cards[(front + 1) % cards.length].id : card.id; setOwn(next); onPick?.(next); }}
            className="@container absolute inset-x-0 bottom-0 aspect-[1.586] origin-top overflow-hidden text-left"
            style={{
              zIndex: cards.length - back,
              background: paint, color: ink,
              borderRadius: "3.7% / 5.9%", // the 3.18 mm corner of a bank card
              /* the edge catches light at the top, and each card rests on the one behind it */
              boxShadow: `inset 0 1px 0 oklch(1 0 0 / ${dark ? 0.32 : 0.9}), inset 0 0 0 1px oklch(${dark ? "1 0 0 / 0.1" : "0 0 0 / 0.12"}), 0 -1px 10px oklch(0 0 0 / 0.28)`,
              filter: card.status === "Frozen" ? "grayscale(1) brightness(0.85)" : undefined,
              transform: `translateY(${-peek * back}px) scale(${1 - back * 0.05})`,
              transition: "transform var(--duration-slow) var(--ease-move), filter var(--duration-slow) var(--ease-move)",
            }}
          >
            <Surface brushed={card.finish === "silver"} />
            {/* light falling across the face */}
            <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(115deg, transparent 30%, oklch(1 0 0 / ${dark ? 0.09 : 0.35}) 44%, transparent 58%)` }} />
            <span aria-hidden className="absolute flex items-center justify-between" style={{ left: "6.5%", right: "6.5%", top: 0, height: Math.max(peek, 0) + 4 }}>
              <span className="flex items-center gap-2 text-lead font-semibold">{mark}{bank}</span>
              <span className="text-body font-medium">{card.name}</span>
            </span>
            <span aria-hidden style={{ ...at(6.5, 31), width: "13.6%" }}><Chip /></span>
            <span aria-hidden style={{ ...at(23, 35), width: "5.4%" }}><Contactless /></span>
            <span aria-hidden className="flex font-medium whitespace-nowrap tabular-nums" style={{ ...at(6.5, 57), gap: "4cqw", fontSize: "6.6cqw", lineHeight: 1.1, letterSpacing: "0.06em", textShadow: raised }}>
              {["••••", "••••", "••••", card.last4].map((group, n) => <span key={n}>{group}</span>)}
            </span>
            <span aria-hidden className="absolute flex items-end justify-between gap-2" style={{ left: "6.5%", right: "6.5%", bottom: "8%" }}>
              <span className="flex min-w-0 flex-col" style={{ gap: "1cqw", fontSize: "max(var(--text-caption), 3.7cqw)", lineHeight: 1.15, textShadow: raised }}>
                <span className="tabular-nums">Valid to {card.expires}</span>
                <span className="truncate font-medium tracking-wide uppercase">{card.holder}</span>
              </span>
              {network}
            </span>
          </button>
        );
      })}
    </div>
  );
}
