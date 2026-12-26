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
  { name: "Rent and other", value: sum(month, (d) => d.rent + d.other) },
];
export const spentTotal = SPENT.reduce((n, s) => n + s.value, 0);

export const BALANCE = 684250.4;
export const TAX = { value: 93400, coming: 18000, max: 150000 };
export const CARDS: BankCard[] = [
  { id: "shop", name: "Shop", holder: "Hana Tesfaye", last4: "4471", expires: "09/29", finish: "black" },
  { id: "online", name: "Online", holder: "Hana Tesfaye", last4: "2086", expires: "03/28", finish: "silver" },
  { id: "driver", name: "Delivery", holder: "Abel Girma", last4: "7719", expires: "11/28", finish: "brand" },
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
  { id: "m8", name: "Card sales", detail: "Thursday", amount: 21460 },
  { id: "m9", name: "Tena Flour Mill", detail: "Tuesday", amount: -34800 },
  { id: "m10", name: "Bole Garden Hotel", detail: "Tuesday", amount: 12600 },
];
/* who paid in December: the counter first, then the standing orders. It adds up to the month. */
export const monthIn = sum(month, (d) => d.in);
const ORDERS = [{ label: "Bole Garden Hotel", value: 88200 }, { label: "Kidist wedding cakes", value: 58800 }, { label: "Tosca", value: 46500 }, { label: "Kidane School", value: 31200 }];
export const PAYERS = [{ label: "At the counter", value: monthIn - ORDERS.reduce((n, o) => n + o.value, 0) }, ...ORDERS];
export const NEXT_DAYS = Array.from({ length: 10 }, (_, i) => new Date(TODAY.getTime() + i * DAY).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }));
/* the day each open bill leaves the account, counted from today */
export const LEAVES: Record<string, number> = { flour: 2, power: 4, rent: 6 };
export const REGULAR = [
  { name: "Wages", when: "Every Friday", amount: 38400, icon: "users" },
  { name: "Flour", when: "Every Tuesday", amount: 33900, icon: "package" },
  { name: "Shop rent", when: "On the 1st", amount: 52000, icon: "home" },
] as const;
/* what each card paid for, on the last fourteen days */
export const CARD_DAYS = Array.from({ length: 14 }, (_, i) => String(new Date(TODAY.getTime() - (13 - i) * DAY).getUTCDate()));
export const CARD_USE: Record<string, { spent: number; limit: number; days: number[]; places: { label: string; value: number }[]; moves: MoneyRow[] }> = {
  shop: {
    spent: 42300, limit: 80000, days: [1200, 0, 3400, 2100, 0, 4320, 900, 2600, 0, 1850, 3150, 0, 2400, 4320],
    places: [{ label: "Eggs and butter", value: 21600 }, { label: "Repairs", value: 9450 }, { label: "Boxes and bags", value: 7150 }, { label: "Cleaning", value: 4100 }],
    moves: [{ id: "s1", name: "Eggs and butter", detail: "Today, 6:50 AM", amount: -4320.5, icon: "package" }, { id: "s2", name: "Boxes and bags", detail: "Yesterday", amount: -2400, icon: "package" }, { id: "s3", name: "Oven repair", detail: "Wednesday", amount: -3150, icon: "bolt" }, { id: "s4", name: "Cleaning", detail: "Tuesday", amount: -1850, icon: "home" }],
  },
  online: {
    spent: 11750, limit: 30000, days: [0, 890, 0, 0, 1450, 0, 0, 2600, 0, 0, 890, 0, 1320, 0],
    places: [{ label: "Baking tins", value: 5200 }, { label: "Website", value: 2670 }, { label: "Labels", value: 2310 }, { label: "Music", value: 1570 }],
    moves: [{ id: "o1", name: "Labels", detail: "Yesterday", amount: -1320, icon: "package" }, { id: "o2", name: "Website", detail: "Wednesday", amount: -890, icon: "home" }, { id: "o3", name: "Baking tins", detail: "Sunday", amount: -2600, icon: "package" }, { id: "o4", name: "Music", detail: "Dec 17", amount: -1450, icon: "bolt" }],
  },
  driver: {
    spent: 6400, limit: 15000, days: [420, 380, 0, 510, 460, 0, 640, 390, 0, 450, 520, 480, 0, 610],
    places: [{ label: "Fuel", value: 4300 }, { label: "Parking", value: 1150 }, { label: "Car wash", value: 950 }],
    moves: [{ id: "d1", name: "Fuel", detail: "Today, 5:40 AM", amount: -610, icon: "bolt" }, { id: "d2", name: "Parking", detail: "Thursday", amount: -480, icon: "home" }, { id: "d3", name: "Fuel", detail: "Wednesday", amount: -520, icon: "bolt" }, { id: "d4", name: "Car wash", detail: "Tuesday", amount: -450, icon: "package" }],
  },
};
export const POTS = [
  { code: "USD", name: "US dollar", value: 1840.25, rates: [152, 153, 153, 155, 154, 156, 157] },
  { code: "EUR", name: "Euro", value: 620, rates: [181, 180, 182, 181, 179, 180, 178] },
  { code: "KES", name: "Kenyan shilling", value: 48500, rates: [118, 119, 119, 120, 122, 121, 123] },
];
