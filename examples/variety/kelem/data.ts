import type { BankCard } from "@/formic/components/BankCards";
import type { FlowDay } from "@/formic/components/FlowBars";
import type { MoneyRow } from "@/formic/components/MoneyList";

/* Dabo House, a bakery in Addis Ababa, on Saturday 26 December 2026. Every total on the page is worked out from these days. */
export const TODAY = new Date(Date.UTC(2026, 11, 26));
const DAY = 86400000;
const SOLD = [15, 24, 27, 25, 29, 33, 41]; // thousand birr, Sunday first
type Day = FlowDay & { date: Date; flour: number; wages: number; rent: number; other: number };
export const DAYS: Day[] = Array.from({ length: 56 }, (_, i) => {
  const date = new Date(TODAY.getTime() - (55 - i) * DAY), week = date.getUTCDay();
  const sway = ((i * 47) % 11) - 5, growth = 1 + i / 260;
  const flour = week === 2 ? 31200 + ((i * 13) % 7) * 900 : 0;
  const wages = week === 5 ? 38400 : 0;
  const rent = date.getUTCDate() === 1 ? 52000 : 0;
  const other = 2600 + ((i * 29) % 13) * 380;
  return {
    date, flour, wages, rent, other,
    label: date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }),
    in: Math.round((SOLD[week] + sway * 0.9) * growth * 10) * 100,
    out: flour + wages + rent + other,
  };
});
const sum = (days: Day[], of: (d: Day) => number) => days.reduce((n, d) => n + of(d), 0);
export const WEEK_FROM = 50; // Monday 21 December
export const week = DAYS.slice(WEEK_FROM), before = DAYS.slice(WEEK_FROM - 7, WEEK_FROM - 1);
export const month = DAYS.filter((d) => d.date.getUTCMonth() === 11);
export const weekIn = sum(week, (d) => d.in), weekOut = sum(week, (d) => d.out);
const change = (now: number, then: number) => Math.round(((now - then) / then) * 100);
export const inChange = change(weekIn, sum(before, (d) => d.in)), outChange = change(weekOut, sum(before, (d) => d.out));
export const TICKS = DAYS.flatMap((d, i) => (i % 14 === 1 ? [{ index: i, label: d.date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) }] : []));
export const profit = sum(month, (d) => d.in - d.out), GOAL = 450000;
export const SPENT = [
  { name: "Wages", value: sum(month, (d) => d.wages) },
  { name: "Flour", value: sum(month, (d) => d.flour) },
  { name: "Rent", value: sum(month, (d) => d.rent) },
  { name: "Other", value: sum(month, (d) => d.other) },
].sort((a, b) => b.value - a.value);
export const spentTotal = SPENT.reduce((n, s) => n + s.value, 0);

export const BALANCE = 684250.4;
export const TAX = { value: 93400, coming: 18000, max: 150000 };
export const CARDS: BankCard[] = [
  { id: "shop", name: "Shop", holder: "Hana Tesfaye", last4: "4471", expires: "09/29", tone: "ink", status: "Active" },
  { id: "online", name: "Online", holder: "Hana Tesfaye", last4: "2086", expires: "03/28", tone: "plain", status: "Active" },
  { id: "driver", name: "Delivery", holder: "Abel Girma", last4: "7719", expires: "11/28", tone: "ink", status: "Active" },
];
export const BILLS: MoneyRow[] = [
  { id: "flour", name: "Tena Flour Mill", detail: "Monday", amount: -33900, icon: "package", waiting: true },
  { id: "power", name: "Electricity", detail: "Wed, Dec 30", amount: -8750, icon: "bolt" },
  { id: "rent", name: "Shop rent", detail: "Fri, Jan 1", amount: -52000, icon: "home" },
];
export const MOVES: MoneyRow[] = [
  { id: "m1", name: "Card sales", detail: "Today, 8:40 AM", amount: 18240 },
  { id: "m2", name: "Bole Garden Hotel", detail: "Today, 7:15 AM", amount: 12600 },
  { id: "m3", name: "Eggs and butter", detail: "Today, 6:50 AM", amount: -4320.5 },
  { id: "m4", name: "Wages, 6 people", detail: "Yesterday", amount: -38400 },
  { id: "m5", name: "Card sales", detail: "Yesterday", amount: 27955.75 },
  { id: "m6", name: "Oven repair", detail: "Thursday", amount: -3150 },
  { id: "m7", name: "Kidist wedding cakes", detail: "Thursday", amount: 9800 },
];
export const POTS = [
  { code: "USD", name: "US dollar", value: 1840.25, rates: [152, 153, 153, 155, 154, 156, 157] },
  { code: "EUR", name: "Euro", value: 620, rates: [181, 180, 182, 181, 179, 180, 178] },
  { code: "KES", name: "Kenyan shilling", value: 48500, rates: [118, 119, 119, 120, 122, 121, 123] },
];
