/* Kiya Studio, a design firm of nine, seen by its accountant on Saturday 26 December 2026. In birr; totals come from the rows. */
const DAY = 86400000, TODAY = Date.UTC(2026, 11, 26);
export const KINDS = ["Pay", "Rent", "Tools", "Travel"];
const dates = Array.from({ length: 21 }, (_, i) => new Date(TODAY - (20 - i) * DAY));
export const DAYS = dates.map((d) => ({ short: String(d.getUTCDate()), full: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }), week: d.getUTCDay() }));
export const SPEND = [
  DAYS.map((d) => (d.week === 5 ? 96500 : 0)),
  DAYS.map((_, i) => (i === 9 ? 64000 : i === 2 ? 8200 : i === 16 ? 11400 : 0)),
  DAYS.map((d, i) => (d.week === 0 ? 0 : [0, 3400, 0, 12600, 2100, 0, 5800][(i * 5) % 7])),
  DAYS.map((d, i) => (d.week === 0 || d.week === 6 ? 0 : [2600, 0, 7400, 0, 1900][(i * 3) % 5])),
];
export const spent = SPEND.flat().reduce((a, b) => a + b, 0);
const HIGH = [612, 648, 590, 702, 764, 731, 688, 742, 815, 794, 872, 948], LOW = [488, 502, 511, 527, 540, 566, 558, 549, 571, 602, 598, 617];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => ({ label, high: HIGH[i] * 1000, low: LOW[i] * 1000 })).slice(4);
export const NOW = MONTHS[MONTHS.length - 1], THEN = MONTHS[MONTHS.length - 2];
export const change = (a: number, b: number) => Math.round(((a - b) / b) * 100);
export const CLIENTS = [
  { name: "Lalo Foods", value: 412000, change: 38 },
  { name: "Sunbird Clinic", value: 266000, change: 12 },
  { name: "Tosca", value: 168000, change: -9 },
  { name: "Others", value: 102000, change: 4 },
]; // adds up to December's income
export type Invoice = { id: string; client: string; what: string; amount: number; due: string; days: number };
export const INVOICES: Invoice[] = [
  { id: "0418", client: "Tosca", what: "Menu and signs", amount: 84000, due: "Dec 12", days: -14 },
  { id: "0421", client: "Sunbird Clinic", what: "Booking pages", amount: 133000, due: "Dec 21", days: -5 },
  { id: "0424", client: "Lalo Foods", what: "Packaging, second part", amount: 206000, due: "Dec 30", days: 4 },
  { id: "0425", client: "Kidane School", what: "Year book", amount: 47500, due: "Jan 5", days: 10 },
  { id: "0426", client: "Relay", what: "Van colors", amount: 58000, due: "Jan 9", days: 14 },
];
export const owed = INVOICES.reduce((n, i) => n + i.amount, 0), late = INVOICES.filter((i) => i.days < 0);
export const CASH = 1284300, RUNWAY = { months: CASH / NOW.low, goal: 3 };
/* the year's paid invoices: the larger, the longer the wait */
const WHO = ["Lalo Foods", "Sunbird Clinic", "Tosca", "Kidane School", "Relay"];
export const PAID = Array.from({ length: 30 }, (_, i) => { const size = 16000 + ((i * 53) % 30) * 6400; return { name: WHO[i % 5], x: Math.max(3, Math.round(6 + size / 6800 + (((i * 37) % 23) - 11))), y: size, color: 1 as const }; });

/* the bank balance on every day since July: it ends on today's cash and grows by what each month kept */
const PAYDAY = 5;
const past = (n: number) => new Date(TODAY - n * DAY);
const daily = (n: number) => { // money in arrives in lumps, pay leaves on Fridays
  const d = past(n), into = ((d.getUTCDate() * 7) % 11) / 11;
  return 58000 * Math.sin(d.getUTCDate() / 4.6) + 46000 * into - (d.getUTCDay() === PAYDAY ? 52000 : 0);
};
const kept = (n: number) => (331000 / 26) * Math.min(n, 26) + (n > 26 ? (n - 26) * 7900 : 0);
const BALANCES = Array.from({ length: 366 }, (_, i) => Math.round(CASH - kept(i) * 0.62 + daily(i) - daily(0)));
export const RANGES = { "1m": 30, "3m": 91, "6m": 182 } as const;
export type Range = keyof typeof RANGES;
export const cashFor = (range: Range) => {
  const n = RANGES[range];
  const days = Array.from({ length: n }, (_, i) => { const back = n - 1 - i, d = past(back); return { date: d, label: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }), value: BALANCES[back], before: BALANCES[back + n] }; });
  const every = range === "1m" ? 7 : 0;
  const ticks = days.flatMap((d, i) => (every ? (i % every === 1 ? [{ index: i, label: d.date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) }] : []) : d.date.getUTCDate() === 1 ? [{ index: i, label: d.date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }) }] : []));
  return { days, ticks };
};
/* what is owed, by when */
const sumOf = (rows: Invoice[]) => rows.reduce((n, i) => n + i.amount, 0);
export const AGES = [
  { name: "Late", rows: late },
  { name: "This week", rows: INVOICES.filter((i) => i.days >= 0 && i.days < 7) },
  { name: "January", rows: INVOICES.filter((i) => i.days >= 7) },
].map((a) => ({ ...a, value: sumOf(a.rows) }));
export type Entry = { id: string; name: string; what: string; number: string; kind: "in" | "out"; amount: number; state: "Paid" | "Late" | "No receipt"; date: string; icon: "receipt" | "users" | "adjustments" | "map-pin" | "home" };
export const ENTRIES: Entry[] = [
  { id: "e1", name: "Weekly pay", what: "9 people", number: "P-52", kind: "out", amount: -96500, state: "Paid", date: "Dec 25", icon: "users" },
  { id: "e2", name: "Train to Adama", what: "Site visit", number: "T-31", kind: "out", amount: -7400, state: "No receipt", date: "Dec 25", icon: "map-pin" },
  { id: "e3", name: "Lalo Foods", what: "Packaging, first part", number: "0417", kind: "in", amount: 206000, state: "Paid", date: "Dec 23", icon: "receipt" },
  { id: "e4", name: "Sunbird Clinic", what: "Booking pages", number: "0421", kind: "in", amount: 133000, state: "Late", date: "Dec 21", icon: "receipt" },
  { id: "e5", name: "Studio rent", what: "December", number: "R-12", kind: "out", amount: -64000, state: "Paid", date: "Dec 15", icon: "home" },
];
export const PEOPLE = [
  { id: "c1", name: "Lalo Foods", what: "Food maker", year: 2140000, open: 206000, wait: 14 },
  { id: "c2", name: "Sunbird Clinic", what: "Health", year: 1580000, open: 133000, wait: 29 },
  { id: "c3", name: "Tosca", what: "Restaurant", year: 1120000, open: 84000, wait: 18 },
  { id: "c4", name: "Kidane School", what: "Education", year: 760000, open: 47500, wait: 27 },
  { id: "c5", name: "Relay", what: "Deliveries", year: 540000, open: 58000, wait: 24 },
];
export const TAX = { done: 5, steps: 8, due: "Jan 30", vat: 92400 };
/* entries checked, Monday to Saturday */
export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((name, i) => ({ name, value: [14, 22, 11, 18, 26, 9][i] }));
export const week = WEEK.reduce((n, d) => n + d.value, 0);

/* invoices that were paid lately */
export const SETTLED = [
  { id: "0417", client: "Lalo Foods", what: "Packaging, first part", amount: 206000, due: "Dec 23", took: 12 },
  { id: "0416", client: "Sunbird Clinic", what: "Waiting room signs", amount: 74000, due: "Dec 15", took: 31 },
  { id: "0415", client: "Tosca", what: "Winter menu", amount: 84000, due: "Dec 9", took: 17 },
  { id: "0413", client: "Relay", what: "Van colors, sketches", amount: 36000, due: "Dec 3", took: 22 },
  { id: "0412", client: "Kidane School", what: "Open day posters", amount: 28500, due: "Nov 28", took: 26 },
  { id: "0410", client: "Lalo Foods", what: "Label system", amount: 206000, due: "Nov 25", took: 14 },
];
/* spent so far this month against November, day by day */
const NOVEMBER = [0, 9200, 14100, 18800, 21300, 117800, 122400, 122400, 128900, 134200, 141800, 146300, 242800, 246100, 246100, 317400, 322800, 331200, 336900, 433400, 438800, 438800, 446200, 451900, 458300, 463700];
export const SO_FAR = Array.from({ length: 26 }, (_, i) => {
  const from = 6 - 1, value = i < from ? [8200, 12900, 19400, 116100, 120300][i] : 120300 + SPEND.reduce((n, kind) => n + kind.slice(0, i - from + 1).reduce((a, b) => a + b, 0), 0);
  return { label: new Date(Date.UTC(2026, 11, i + 1)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }), value, before: NOVEMBER[i] };
});
export const spentSoFar = SO_FAR[SO_FAR.length - 1].value;
/* what each kind may cost in a month */
const PLANNED = [386000, 84000, 90000, 48000], EARLY = [96500, 8200, 11400, 4200];
export const PLANS = KINDS.map((name, i) => ({ name, spent: EARLY[i] + SPEND[i].reduce((a, b) => a + b, 0), plan: PLANNED[i] }));
/* one client's income over the last six months; it follows the year */
export const clientMonths = (c: (typeof PEOPLE)[number]) => { const at = PEOPLE.indexOf(c); return MONTHS.slice(-6).map((m, i) => ({ month: m.label, value: i === 5 ? CLIENTS.find((x) => x.name === c.name)?.value ?? c.open : Math.round((c.year / 12) * (0.6 + (((i + 2) * (at + 3) * 5) % 9) / 10) / 1000) * 1000 })); };
