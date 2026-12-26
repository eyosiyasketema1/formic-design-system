/* Selam Haile's savings and investments on Saturday 26 December 2026, in birr. The companies are made up. */
import type { BankCard } from "@/formic/components/BankCards";
export type Holding = { id: string; name: string; detail: string; value: number; change: number; icon: "building" | "bolt" | "shield" | "home" | "wallet" | "star"; kind: string };
export const HOLDINGS: Holding[] = [
  { id: "bills", name: "Treasury bills", detail: "Six months, to April", value: 1240000, change: 7.2, icon: "shield", kind: "Bills" },
  { id: "cement", name: "Highland Cement", detail: "2,400 shares", value: 684000, change: 14.6, icon: "building", kind: "Shares" },
  { id: "power", name: "Semay Power", detail: "1,850 shares", value: 462500, change: 9.1, icon: "bolt", kind: "Shares" },
  { id: "hotels", name: "Wofa Hotels", detail: "900 shares", value: 198000, change: -3.4, icon: "home", kind: "Shares" },
  { id: "gold", name: "Gold", detail: "28 grams", value: 341600, change: 18.3, icon: "star", kind: "Gold" },
  { id: "cash", name: "Savings account", detail: "Ready any day", value: 322500, change: 6, icon: "wallet", kind: "Cash" },
];
export const TOTAL = HOLDINGS.reduce((n, h) => n + h.value, 0);
export const KINDS = ["Shares", "Bills", "Gold", "Cash"].map((name) => ({ name, value: HOLDINGS.filter((h) => h.kind === name).reduce((n, h) => n + h.value, 0) })).sort((a, b) => b.value - a.value);
const TODAY = Date.UTC(2026, 11, 26), DAY = 86400000;
const day = (n: number, how: Intl.DateTimeFormatOptions) => new Date(TODAY - n * DAY).toLocaleDateString("en-US", { ...how, timeZone: "UTC" });
/* a year that ends on today's total: a slow climb, two soft months, small daily moves */
const shape = Array.from({ length: 365 }, (_, i) => 2_890_000 + i * 960 + 62000 * Math.sin(i / 27) + 34000 * Math.sin(i / 9.5 + 1) + (((i * 7919) % 97) - 48) * 420);
const shift = TOTAL - shape[364];
export const YEAR = shape.map((v, i) => ({ label: day(364 - i, { month: "short", day: "numeric" }), month: day(364 - i, { month: "short" }), date: new Date(TODAY - (364 - i) * DAY).getUTCDate(), value: Math.round(v + (shift * i) / 364) }));
export const RANGES = { "1m": 31, "3m": 92, "6m": 183 } as const;
export const GREW = TOTAL - YEAR[0].value;
export const PLAN = { amount: 25000, day: "Friday, Jan 1", into: "Treasury bills" };
export const CARDS: BankCard[] = [{ id: "tirfo", name: "Savings", holder: "Selam Haile", last4: "3096", expires: "05/30", finish: "brand" }];
export const EVENTS = [
  { id: "e1", name: "Highland Cement pays a dividend", when: "Dec 30", amount: 16800 },
  { id: "e2", name: "Monthly plan", when: "Jan 1", amount: -25000 },
  { id: "e3", name: "Wofa Hotels pays a dividend", when: "Jan 14", amount: 4500 },
  { id: "e4", name: "Treasury bills end", when: "Apr 9", amount: 1240000 },
];

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/* one holding over the year: it ends on today's value and started where its change says it did */
const PAID: Record<string, number> = { bills: 83200, cement: 31400, power: 18500, hotels: 9000, gold: 0, cash: 18300 };
export const storyOf = (h: Holding) => {
  const start = h.value / (1 + h.change / 100), rough = h.kind === "Cash" || h.kind === "Bills" ? 0 : h.value * 0.022, seed = h.id.length;
  const months = MONTHS.map((_, i) => Math.round(start + ((h.value - start) * (i + 1)) / 12 + (i < 11 ? rough * Math.sin(i * 1.7 + seed) : 0)));
  return { months, start: Math.round(start), grew: Math.round(h.value - start), paid: PAID[h.id] };
};
/* what the holdings paid out in each quarter; it adds up to the year */
export const PAID_OUT = [{ label: "Winter", value: 24100 }, { label: "Spring", value: 58900 }, { label: "Summer", value: 20700 }, { label: "Autumn", value: 56700 }];
export const paidOut = PAID_OUT.reduce((n, q) => n + q.value, 0);
/* what each holding should pay out next year */
export const NEXT_YEAR = [{ label: "Treasury bills", value: 89200 }, { label: "Highland Cement", value: 34600 }, { label: "Semay Power", value: 20400 }, { label: "Savings account", value: 19350 }, { label: "Wofa Hotels", value: 9000 }];
/** what a monthly amount becomes, with 8% a year on top */
export const grown = (amount: number, years: number) => Array.from({ length: years + 1 }, (_, y) => { let n = TOTAL; for (let m = 0; m < y * 12; m += 1) n = n * (1 + 0.08 / 12) + amount; return Math.round(n); });
