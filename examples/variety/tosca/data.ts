/* Sample data: one Friday dinner at Tosca, frozen at 20:14. Every figure on
   the screens is worked out from these orders and bookings. */
export const NOW = "20:14";
export const PROMISED = 25;

export const DISHES = {
  burrata: { name: "Burrata", price: 520 },
  vitello: { name: "Vitello tonnato", price: 560 },
  ossobuco: { name: "Ossobuco", price: 980 },
  risotto: { name: "Risotto al nero", price: 760 },
  tagliatelle: { name: "Tagliatelle al ragù", price: 640 },
  branzino: { name: "Branzino", price: 920 },
  gnocchi: { name: "Gnocchi", price: 590 },
  cotoletta: { name: "Cotoletta", price: 880 },
  margherita: { name: "Margherita", price: 480 },
} as const;
export type DishKey = keyof typeof DISHES;

export type OpenStage = "new" | "cooking" | "plating" | "ready";
export type Stage = OpenStage | "served";
export const STAGES: { key: OpenStage; title: string }[] = [
  { key: "new", title: "New" },
  { key: "cooking", title: "Cooking" },
  { key: "plating", title: "Plating" },
  { key: "ready", title: "Ready" },
];
export const stageName = (stage: Stage) => STAGES.find((s) => s.key === stage)?.title ?? "Served";

export type Order = {
  id: string;
  table: number;
  guests: number;
  server: string;
  /** when the order reached the kitchen */
  sent: string;
  served?: string;
  stage: Stage;
  items: Partial<Record<DishKey, number>>;
};

export const ORDERS: Order[] = [
  { id: "201", table: 7, guests: 2, server: "Selam Tadesse", sent: "17:32", served: "17:51", stage: "served", items: { burrata: 1, ossobuco: 1, gnocchi: 1 } },
  { id: "202", table: 14, guests: 5, server: "Ruth Abebe", sent: "17:38", served: "17:59", stage: "served", items: { burrata: 2, risotto: 1, gnocchi: 1, cotoletta: 3 } },
  { id: "203", table: 12, guests: 5, server: "Dawit Girma", sent: "17:41", served: "17:59", stage: "served", items: { vitello: 2, ossobuco: 2, risotto: 2, gnocchi: 1 } },
  { id: "204", table: 24, guests: 4, server: "Yared Tekle", sent: "17:49", served: "18:10", stage: "served", items: { burrata: 2, risotto: 1, gnocchi: 2, margherita: 1 } },
  { id: "205", table: 18, guests: 4, server: "Ruth Abebe", sent: "17:56", served: "18:17", stage: "served", items: { vitello: 2, ossobuco: 2, branzino: 1, cotoletta: 1 } },
  { id: "206", table: 16, guests: 3, server: "Ruth Abebe", sent: "18:01", served: "18:23", stage: "served", items: { vitello: 1, ossobuco: 1, cotoletta: 1, margherita: 1 } },
  { id: "207", table: 3, guests: 4, server: "Selam Tadesse", sent: "18:04", served: "18:28", stage: "served", items: { burrata: 2, ossobuco: 1, risotto: 1, tagliatelle: 1, gnocchi: 1 } },
  { id: "208", table: 26, guests: 4, server: "Yared Tekle", sent: "18:07", served: "18:29", stage: "served", items: { burrata: 2, ossobuco: 1, tagliatelle: 1, branzino: 1, margherita: 1 } },
  { id: "209", table: 22, guests: 2, server: "Yared Tekle", sent: "18:13", served: "18:38", stage: "served", items: { burrata: 1, ossobuco: 1, cotoletta: 1 } },
  { id: "210", table: 21, guests: 5, server: "Yared Tekle", sent: "18:18", served: "18:37", stage: "served", items: { burrata: 2, branzino: 4, cotoletta: 1 } },
  { id: "211", table: 9, guests: 5, server: "Dawit Girma", sent: "18:22", served: "18:47", stage: "served", items: { vitello: 2, ossobuco: 1, tagliatelle: 3, cotoletta: 1 } },
  { id: "212", table: 23, guests: 4, server: "Yared Tekle", sent: "18:29", served: "18:51", stage: "served", items: { burrata: 2, ossobuco: 1, risotto: 2, margherita: 1 } },
  { id: "213", table: 15, guests: 5, server: "Ruth Abebe", sent: "18:33", served: "18:52", stage: "served", items: { burrata: 2, risotto: 1, branzino: 2, cotoletta: 1, margherita: 1 } },
  { id: "214", table: 6, guests: 6, server: "Selam Tadesse", sent: "18:36", served: "18:59", stage: "served", items: { vitello: 2, risotto: 2, branzino: 1, cotoletta: 2, margherita: 1 } },
  { id: "215", table: 25, guests: 2, server: "Yared Tekle", sent: "18:41", served: "19:04", stage: "served", items: { burrata: 1, risotto: 1, branzino: 1 } },
  { id: "216", table: 4, guests: 2, server: "Selam Tadesse", sent: "18:47", served: "19:13", stage: "served", items: { vitello: 1, gnocchi: 1, margherita: 1 } },
  { id: "217", table: 5, guests: 4, server: "Selam Tadesse", sent: "18:52", served: "19:13", stage: "served", items: { burrata: 2, risotto: 1, branzino: 1, gnocchi: 1, margherita: 1 } },
  { id: "218", table: 13, guests: 2, server: "Dawit Girma", sent: "18:58", served: "19:27", stage: "served", items: { vitello: 1, risotto: 1, branzino: 1 } },
  { id: "219", table: 8, guests: 4, server: "Dawit Girma", sent: "19:03", served: "19:29", stage: "served", items: { vitello: 2, tagliatelle: 2, gnocchi: 1, margherita: 1 } },
  { id: "220", table: 17, guests: 4, server: "Ruth Abebe", sent: "19:07", served: "19:27", stage: "served", items: { burrata: 2, ossobuco: 1, risotto: 1, gnocchi: 1, cotoletta: 1 } },
  { id: "221", table: 2, guests: 4, server: "Selam Tadesse", sent: "19:11", served: "19:43", stage: "served", items: { burrata: 2, tagliatelle: 2, branzino: 1, gnocchi: 1 } },
  { id: "222", table: 1, guests: 3, server: "Selam Tadesse", sent: "19:16", served: "19:43", stage: "served", items: { vitello: 1, risotto: 1, gnocchi: 1, margherita: 1 } },
  { id: "223", table: 10, guests: 2, server: "Dawit Girma", sent: "19:22", served: "19:48", stage: "served", items: { burrata: 1, risotto: 1, tagliatelle: 1 } },
  { id: "224", table: 19, guests: 2, server: "Ruth Abebe", sent: "19:28", served: "19:54", stage: "served", items: { burrata: 1, risotto: 2 } },
  { id: "225", table: 7, guests: 5, server: "Selam Tadesse", sent: "19:33", stage: "plating", items: { vitello: 2, ossobuco: 1, branzino: 2, gnocchi: 1, cotoletta: 1 } },
  { id: "226", table: 12, guests: 4, server: "Dawit Girma", sent: "19:38", stage: "cooking", items: { vitello: 2, ossobuco: 4 } },
  { id: "227", table: 18, guests: 4, server: "Ruth Abebe", sent: "19:42", stage: "plating", items: { vitello: 2, risotto: 1, branzino: 1, cotoletta: 2 } },
  { id: "228", table: 3, guests: 2, server: "Selam Tadesse", sent: "19:46", stage: "ready", items: { vitello: 1, branzino: 1, margherita: 1 } },
  { id: "229", table: 22, guests: 2, server: "Yared Tekle", sent: "19:52", stage: "ready", items: { burrata: 1, tagliatelle: 1, gnocchi: 1 } },
  { id: "230", table: 9, guests: 3, server: "Dawit Girma", sent: "19:55", stage: "plating", items: { burrata: 1, ossobuco: 1, risotto: 1, cotoletta: 1 } },
  { id: "231", table: 15, guests: 4, server: "Ruth Abebe", sent: "19:58", stage: "cooking", items: { burrata: 2, branzino: 1, gnocchi: 1, cotoletta: 1, margherita: 1 } },
  { id: "232", table: 25, guests: 2, server: "Yared Tekle", sent: "20:02", stage: "cooking", items: { burrata: 1, risotto: 1, tagliatelle: 1 } },
  { id: "233", table: 5, guests: 4, server: "Selam Tadesse", sent: "20:05", stage: "new", items: { vitello: 2, ossobuco: 2, tagliatelle: 1, cotoletta: 1 } },
  { id: "234", table: 20, guests: 3, server: "Yared Tekle", sent: "20:09", stage: "new", items: { burrata: 1, ossobuco: 1, risotto: 1, branzino: 1 } },
  { id: "235", table: 11, guests: 2, server: "Dawit Girma", sent: "20:12", stage: "new", items: { vitello: 1, risotto: 1, tagliatelle: 1 } },
];

export type Booking = { id: string; name: string; time: string; guests: number; table: number; note?: string };
/** still to come tonight */
export const BOOKINGS: Booking[] = [
  { id: "b1", name: "Kidus Assefa", time: "20:20", guests: 2, table: 14 },
  { id: "b2", name: "Liya Worku", time: "20:30", guests: 4, table: 24, note: "Nut allergy" },
  { id: "b3", name: "Elena Conti", time: "20:30", guests: 3, table: 16 },
  { id: "b4", name: "Samuel Desta", time: "20:45", guests: 4, table: 26, note: "High chair" },
  { id: "b5", name: "Nadia Karim", time: "20:45", guests: 2, table: 21 },
  { id: "b6", name: "Abel Getachew", time: "21:00", guests: 5, table: 23, note: "Birthday" },
  { id: "b7", name: "Martha Haile", time: "21:00", guests: 2, table: 4 },
  { id: "b8", name: "Tomas Alemu", time: "21:15", guests: 4, table: 6 },
  { id: "b9", name: "Hiwot Lemma", time: "21:30", guests: 2, table: 13, note: "Window table" },
  { id: "b10", name: "Daniel Rossi", time: "21:30", guests: 3, table: 8 },
];

/* ── worked out from the lists ─────────────────────────── */
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const sum = (values: number[]) => values.reduce((n, v) => n + v, 0);

export const isOpen = (o: Order) => o.stage !== "served";
/** minutes since the kitchen got it, or the minutes it took */
export const minutesTaken = (o: Order) => minutes(o.served ?? NOW) - minutes(o.sent);
/** minutes past the promise; zero or less is on time */
export const minutesOver = (o: Order) => minutesTaken(o) - PROMISED;
export const isLate = (o: Order) => isOpen(o) && minutesOver(o) > 0;
export const dueAt = (o: Order) => clock(minutes(o.sent) + PROMISED);
export const lines = (o: Order) =>
  (Object.keys(o.items) as DishKey[]).map((key) => ({ key, name: DISHES[key].name, count: o.items[key] ?? 0, amount: DISHES[key].price * (o.items[key] ?? 0) }));
export const orderTotal = (o: Order) => sum(lines(o).map((l) => l.amount));
export const summary = (o: Order) => lines(o).map((l) => `${l.count} ${l.name}`).join(", ");
export const guestsOf = (list: { guests: number }[]) => sum(list.map((x) => x.guests));

/* sales so far, every quarter of an hour from 17:30 to 22:30 */
export const QUARTERS = Array.from({ length: 21 }, (_, i) => clock(17 * 60 + 30 + i * 15));
/** the quarter that is ending now (20:15) */
export const NOW_INDEX = QUARTERS.findIndex((q) => minutes(q) >= minutes(NOW));
export const SALES_TONIGHT = QUARTERS.slice(0, NOW_INDEX + 1).map((q) => sum(ORDERS.filter((o) => minutes(o.sent) <= minutes(q)).map(orderTotal)));
export const SALES_LAST_FRIDAY = [
  0, 8900, 17600, 28200, 39500, 51000, 62300, 74100, 85200, 96400, 106100, 115300, 124000, 132600, 141200, 148100, 153400, 157200, 159800, 161000, 161600,
];

/* the kitchen, quarter by quarter: how long an order took, against the promise */
export const served = ORDERS.filter((o) => !isOpen(o));
export const TOOK = Array.from({ length: 8 }, (_, i) => { const from = 17 * 60 + 30 + i * 15, list = served.filter((o) => minutes(o.sent) >= from && minutes(o.sent) < from + 15); return { label: clock(from), value: Math.round(sum(list.map(minutesTaken)) / Math.max(1, list.length)) }; });
export const usualTime = Math.round(sum(served.map(minutesTaken)) / served.length);
/** plates ordered tonight, most first */
export const PLATES = (Object.keys(DISHES) as DishKey[]).map((key) => ({ label: DISHES[key].name, value: sum(ORDERS.map((o) => o.items[key] ?? 0)) })).sort((a, b) => b.value - a.value);
/* the tables that turn over tonight: who sits there now, and who comes next */
const hour = (time: string) => minutes(time) / 60;
const seatedAt = (table: number) => ORDERS.filter((o) => o.table === table).slice(-1)[0];
export const TABLES = [...BOOKINGS].sort((a, b) => a.table - b.table).map((b) => {
  const now = seatedAt(b.table), from = now ? hour(now.sent) - 0.25 : 0, to = now ? Math.min(hour(b.time) - 0.1, hour(now.sent) + 1.4) : 0;
  return { booking: b, now: now && to > hour(NOW) ? { guests: now.guests, from, to } : undefined, from: hour(b.time), to: hour(b.time) + 1.5 };
});
export const ARRIVALS = ["20:15", "20:30", "20:45", "21:00", "21:15", "21:30"].map((time) => ({ time, guests: guestsOf(BOOKINGS.filter((b) => minutes(b.time) >= minutes(time) && minutes(b.time) < minutes(time) + 15)) }));
export const minutesTo = (time: string) => minutes(time) - minutes(NOW);
export const nowHour = hour(NOW);
