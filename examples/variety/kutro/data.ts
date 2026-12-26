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
