/* Sample data for Tosca: one Friday dinner, frozen at 20:14. In the app these
   come from the till; everything the screens count is worked out from this list. */
export type Stage = "new" | "cooking" | "pass" | "served";
export type Dish = { name: string; qty: number; plated: boolean };
export type Order = { id: string; table: number; waiter: string; stage: Stage; placed: number; served?: number; dishes: Dish[] };

export const STAGES: { key: Stage; title: string }[] = [
  { key: "new", title: "To start" },
  { key: "cooking", title: "Cooking" },
  { key: "pass", title: "At the pass" },
  { key: "served", title: "Just served" },
];
/** minutes from order to table that the house promises */
export const GOAL = 25;
export const at = (time: string) => { const [h, m] = time.split(":").map(Number); return h * 60 + m; };
export const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
export const NOW = at("20:14");

/* "2 branzino*, 1 osso buco": a star marks what is already plated */
const dishes = (text: string): Dish[] => text.split(", ").map((part) => {
  const [qty, ...name] = part.replace(/\*$/, "").split(" ");
  return { name: name.join(" "), qty: Number(qty), plated: part.endsWith("*") };
});
const open = (table: number, waiter: string, stage: Stage, placed: string, what: string): Order => ({ id: `t${table}-${placed}`, table, waiter, stage, placed: at(placed), dishes: dishes(what) });
const done = (table: number, waiter: string, placed: string, served: string, what: string): Order => ({
  id: `t${table}-${placed}`, table, waiter, stage: "served", placed: at(placed), served: at(served), dishes: dishes(what).map((d) => ({ ...d, plated: true })),
});

const MARTA = "Marta Conti", ELIO = "Elio Greco", SOFIA = "Sofia Riva";
export const ORDERS: Order[] = [
  open(14, MARTA, "cooking", "19:38", "2 branzino, 1 osso buco*"),
  open(5, ELIO, "cooking", "19:45", "1 tagliata, 2 cacio e pepe*"),
  open(7, SOFIA, "pass", "19:47", "2 tagliatelle*, 1 tagliata*"),
  open(9, MARTA, "cooking", "19:53", "2 risotto*, 1 branzino"),
  open(12, SOFIA, "pass", "19:57", "2 risotto*"),
  open(2, ELIO, "cooking", "20:01", "2 cacio e pepe, 2 tagliatelle"),
  open(8, MARTA, "new", "20:06", "2 osso buco, 1 branzino"),
  open(11, ELIO, "new", "20:09", "1 branzino, 1 cacio e pepe, 1 insalata"),
  open(3, SOFIA, "new", "20:11", "2 tagliatelle, 1 burrata"),
  done(4, SOFIA, "19:48", "20:11", "2 risotto, 1 burrata"),
  done(10, ELIO, "19:36", "20:07", "3 branzino"),
  done(1, MARTA, "19:41", "20:02", "2 tagliatelle"),
  done(6, SOFIA, "19:33", "19:54", "1 osso buco, 1 cacio e pepe"),
  done(3, SOFIA, "19:22", "19:40", "2 cacio e pepe"),
  done(8, MARTA, "19:18", "19:39", "2 tagliata, 1 insalata"),
  done(11, ELIO, "19:12", "19:39", "1 branzino, 2 risotto"),
  done(2, ELIO, "19:07", "19:24", "4 tagliatelle"),
  done(12, SOFIA, "19:01", "19:19", "2 burrata, 1 risotto"),
  done(9, MARTA, "18:55", "19:15", "2 osso buco"),
  done(5, ELIO, "18:49", "19:05", "1 cacio e pepe, 1 insalata"),
  done(14, MARTA, "18:44", "19:06", "2 branzino, 1 tagliatelle"),
  done(7, SOFIA, "18:38", "18:53", "2 burrata"),
  done(1, MARTA, "18:32", "18:50", "1 risotto, 1 tagliatelle"),
];

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const plates = (list: Dish[]) => list.reduce((sum, d) => sum + d.qty, 0);
export const names = (list: Dish[]) => list.map((d) => `${d.qty} ${d.name}`).join(", ");
export const waited = (o: Order) => (o.served ?? NOW) - o.placed;
export const overdue = (o: Order) => Math.max(0, waited(o) - GOAL);
export const isOpen = (o: Order) => o.stage !== "served";
export const oldestFirst = (a: Order, b: Order) => a.placed - b.placed;

/** the one line that says where an order stands against the promise */
export function standing(o: Order): { text: string; tone: "red" | "orange" | "neutral" } {
  const late = overdue(o), left = GOAL - waited(o);
  if (late) return { text: `${late} min late`, tone: "red" };
  if (!isOpen(o)) return { text: `${waited(o)} min`, tone: "neutral" };
  return { text: `${left} min left`, tone: left <= 5 ? "orange" : "neutral" };
}
/** what holds an open order up, in the kitchen's words */
export function holding(o: Order) {
  if (o.stage === "pass") return `Ready, waiting for ${o.waiter.split(" ")[0]}`;
  const left = o.dishes.filter((d) => !d.plated);
  return left.length ? `Waiting for ${names(left)}` : "All plated, not at the pass yet";
}
/** an order after it moves to another stage */
export const moved = (o: Order, stage: Stage): Order => ({
  ...o, stage,
  served: stage === "served" ? NOW : undefined,
  dishes: stage === "pass" || stage === "served" ? o.dishes.map((d) => ({ ...d, plated: true })) : o.dishes,
});
