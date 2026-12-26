/* Tana Weavers, 48 people in Bahir Dar, on Saturday 26 December 2026. December is paid on Wednesday the 30th. Every total is worked out from the people. */
const NAMES = ["Abebe Kassa", "Almaz Desta", "Bekele Tadesse", "Birtukan Ayele", "Dawit Mengistu", "Eleni Worku", "Fikru Alemu", "Genet Haile", "Getachew Bogale", "Hiwot Lemma", "Kebede Assefa", "Liya Tesfaye", "Mekdes Abate", "Mulugeta Zewdu", "Rahel Girma", "Samuel Berhe", "Selamawit Yosef", "Solomon Negash", "Tigist Fekadu", "Yonas Admasu", "Zenebech Molla", "Aster Belay", "Biruk Shiferaw", "Chaltu Bekele"];
const TEAMS = [{ team: "Weaving", role: "Weaver", base: 14200 }, { team: "Weaving", role: "Loom lead", base: 21800 }, { team: "Dyeing", role: "Dyer", base: 13600 }, { team: "Sewing", role: "Tailor", base: 15100 }, { team: "Shop", role: "Sales", base: 12900 }, { team: "Office", role: "Accountant", base: 26400 }] as const;
const BANDS: [number, number][] = [[2000, 0], [2000, 0.15], [3000, 0.2], [3000, 0.25], [4000, 0.3], [Infinity, 0.35]];
const taxOn = (pay: number) => { let left = pay, tax = 0; for (const [width, rate] of BANDS) { const part = Math.min(left, width); tax += part * rate; left -= part; } return Math.round(tax); };
export type State = "Ready" | "Check hours" | "No bank account";
export type Person = { id: string; name: string; role: string; team: string; base: number; extra: number; tax: number; pension: number; net: number; state: State };
const WAIT: Record<number, State> = { 3: "Check hours", 9: "Check hours", 14: "No bank account", 22: "Check hours", 30: "Check hours", 37: "No bank account", 41: "Check hours" };
export const PEOPLE: Person[] = Array.from({ length: 48 }, (_, i) => {
  const t = TEAMS[[0, 0, 2, 3, 0, 4, 1, 3, 0, 2, 5, 3][i % 12]];
  const name = i < 24 ? NAMES[i] : `${NAMES[(i * 7) % 24].split(" ")[0]} ${NAMES[(i * 5 + 3) % 24].split(" ")[1]}`;
  const base = t.base + ((i * 37) % 9) * 350, extra = i % 3 === 0 ? 900 + ((i * 13) % 7) * 240 : 0;
  const pension = Math.round(base * 0.07), tax = taxOn(base + extra);
  return { id: `p${i}`, name, role: t.role, team: t.team, base, extra, tax, pension, net: base + extra - tax - pension, state: WAIT[i] ?? "Ready" };
});
export const add = (of: (p: Person) => number, list = PEOPLE) => list.reduce((n, p) => n + of(p), 0);
export const NET = add((p) => p.net), TAX = add((p) => p.tax), PENSION = add((p) => p.pension), EXTRA = add((p) => p.extra);
export const COST = NET + TAX + PENSION;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/* two years of paydays: a raise each July, one more pair of hands now and then, a thirteenth month never */
export const PAYDAYS = Array.from({ length: 24 }, (_, i) => {
  const m = i % 12, year = 2025 + Math.floor(i / 12);
  const step = 0.7 + i * 0.0085 + (i >= 6 ? 0.045 : 0) + (i >= 18 ? 0.05 : 0) + ([0, 2, 1, 4, 2, 0, 1, 3, 5, 2, 1, 3][m] - 2) / 180;
  return { label: `${MONTHS[m]} ${year}`, value: i === 23 ? COST : Math.round((COST * step) / 100) * 100, tick: m % 3 === 0 ? (m === 0 ? String(year) : MONTHS[m]) : undefined };
});
export const NOTE = Math.round(((COST - PAYDAYS[22].value) / PAYDAYS[22].value) * 100);
export const STEPS = [
  { id: "hours", label: "Check the hours", by: "Dec 24", done: true },
  { id: "extra", label: "Approve overtime", by: "Dec 24", done: true },
  { id: "new", label: "Add two new weavers", by: "Dec 25", done: true },
  { id: "tax", label: "Work out income tax", by: "Dec 28", done: false },
  { id: "slips", label: "Send the payslips", by: "Dec 29", done: false },
  { id: "bank", label: "Send it to the bank", by: "Dec 30", done: false },
];

/* the teams, largest first, and what each one costs in December */
export const TEAM_LIST = [...new Set(PEOPLE.map((p) => p.team))].map((name) => {
  const list = PEOPLE.filter((p) => p.team === name), cost = add((p) => p.base + p.extra, list);
  return { name, people: list.length, cost, average: Math.round(cost / list.length), extra: add((p) => p.extra, list) };
}).sort((a, b) => b.cost - a.cost);
/* one payday taken apart: the parts keep December's shares, the crew grew slowly */
export const paydayOf = (at: number) => {
  const p = PAYDAYS[at], share = p.value / COST, people = Math.round(PEOPLE.length - (23 - at) * 0.45);
  const tax = Math.round(TAX * share), pension = Math.round(PENSION * share);
  return { ...p, people, tax, pension, net: p.value - tax - pension, average: Math.round((p.value - tax - pension) / people), change: Math.round(((p.value - PAYDAYS[at - 1].value) / PAYDAYS[at - 1].value) * 1000) / 10 };
};
/* overtime by month, busiest before the holidays */
export const OVERTIME = [0.52, 0.48, 0.61, 0.9, 0.55, 0.5, 0.58, 0.72, 1.08, 0.66, 0.81, 1].map((n) => Math.round((EXTRA * n) / 10) * 10);
