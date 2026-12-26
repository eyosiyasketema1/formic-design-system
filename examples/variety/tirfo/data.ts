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
export const CARDS: BankCard[] = [{ id: "tirfo", name: "Savings", holder: "Selam Haile", last4: "3096", expires: "05/30", finish: "brand", status: "Active" }];
export const EVENTS = [
  { id: "e1", name: "Highland Cement pays a dividend", when: "Dec 30", amount: 16800 },
  { id: "e2", name: "Monthly plan", when: "Jan 1", amount: -25000 },
  { id: "e3", name: "Wofa Hotels pays a dividend", when: "Jan 14", amount: 4500 },
  { id: "e4", name: "Treasury bills end", when: "Apr 9", amount: 1240000 },
];
