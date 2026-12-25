/* Formic Studio's numbers, shared by both versions of the page. Sample data. */
export const money = (n: number) => (n >= 1_000_000 ? `${Math.round(n / 10_000) / 100}M` : `${Math.round(n / 1000)}K`);
export const birr = (n: number) => `ETB ${money(n)}`;

export const PERIODS = {
  week: { months: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], collected: [42_000, 68_000, 55_000, 96_000, 74_000, 31_000], total: "366K", delta: "+9%", vs: "last week", due: "612K", dueDelta: "-4%", win: "60%", winDelta: "+2", hours: "38h", hoursDelta: "3h less", spark: [4, 6, 5, 8, 7, 9] },
  month: { months: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], collected: [214_000, 268_000, 196_000, 301_000, 330_000, 432_000], total: "432K", delta: "+31%", vs: "vs Nov", due: "612K", dueDelta: "-8%", win: "64%", winDelta: "+4", hours: "146h", hoursDelta: "9h less", spark: [5, 6, 5, 8, 9, 12] },
  year: { months: ["2021", "2022", "2023", "2024", "2025", "2026"], collected: [820_000, 1_140_000, 1_480_000, 1_920_000, 2_360_000, 3_180_000], total: "3.18M", delta: "+35%", vs: "vs 2025", due: "612K", dueDelta: "+6%", win: "58%", winDelta: "+7", hours: "1,840h", hoursDelta: "120h more", spark: [3, 5, 6, 8, 9, 12] },
};
export type PeriodKey = keyof typeof PERIODS;

/* one month, week by week; the four add up to the month */
export const WEEKS = ["Week 1", "Week 2", "Week 3", "Week 4"];
export const MONTH_NAMES = ["July", "August", "September", "October", "November", "December"];
const SHARES = [[0.21, 0.32, 0.18, 0.29], [0.26, 0.17, 0.35, 0.22], [0.19, 0.24, 0.21, 0.36]];
export const weeksOf = (total: number) => {
  const first = SHARES[Math.round(total / 1000) % 3].slice(0, 3).map((s) => Math.round((total * s) / 1000) * 1000);
  return [...first, total - first.reduce((a, b) => a + b, 0)];
};

export const SOURCES = [
  { name: "Websites", value: 198_000 },
  { name: "Brand identity", value: 121_000 },
  { name: "Retainers", value: 73_000 },
  { name: "Other", value: 40_000 },
];

export type Due = { id: string; client: string; what: string; amount: string; days: string; tone: "red" | "orange" | "neutral" };
export const DUE: Due[] = [
  { id: "1", client: "Northwind Bank", what: "Brand and site", amount: "ETB 289K", days: "12 days late", tone: "red" },
  { id: "4", client: "Air Lalibela", what: "Booking site", amount: "ETB 118K", days: "5 days late", tone: "red" },
  { id: "2", client: "Sunrise Coffee", what: "Menu board app", amount: "ETB 74K", days: "Due today", tone: "orange" },
  { id: "3", client: "Abay Creamery", what: "Packaging", amount: "ETB 52K", days: "Due Thursday", tone: "neutral" },
  { id: "5", client: "Blue Nile Trust", what: "Annual report", amount: "ETB 79K", days: "Due Jan 4", tone: "neutral" },
];
