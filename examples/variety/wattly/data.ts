/* One sunny Friday, 26 June, frozen at 2 pm. A sample home: 7 kW of panels,
   a 13.5 kWh battery, one electric car. Power is in kW, energy in kWh.
   Everything on the pages is worked out from the readings below, so the
   figures agree with each other. */

const round1 = (n: number) => Math.round(n * 10) / 10;
const sum = (values: number[]) => values.reduce((total, v) => total + v, 0);
/** energy from readings taken once an hour */
const energy = (readings: number[]) => round1(sum(readings) - (readings[0] + readings[readings.length - 1]) / 2);

/** a price in dollars per kWh */
const BUY = 0.3;
const SELL = 0.1;

/* ── the day so far: one reading an hour, midnight to 2 pm ── */
export const HOURS = ["12am", "1am", "2am", "3am", "4am", "5am", "6am", "7am", "8am", "9am", "10am", "11am", "12pm", "1pm", "2pm"];
export const MADE = [0, 0, 0, 0, 0, 0.1, 0.5, 1.4, 2.6, 3.7, 4.6, 5.3, 5.7, 5.8, 5.6];
/** the house and the car together; the car took 3.5 kWh between 8 and 11 */
export const USED = [0.4, 0.3, 0.3, 0.3, 0.3, 0.4, 0.9, 1.6, 1.1, 2.2, 2.6, 0.8, 1.4, 1.0, 0.6];
/** what went to the grid, 8 am to 2 pm: the battery fills first */
const SOLD = [0, 0, 0, 3.5, 3.5, 4.0, 4.2];

export const madeToday = energy(MADE);
export const usedToday = energy(USED);
export const extraToday = round1(madeToday - usedToday);
export const madeNow = MADE[MADE.length - 1];

const soldToday = energy(SOLD);
const carToday = 3.5;
/** filled from the sun, after giving the house 2.3 kWh overnight */
const batteryToday = 8.0;
const houseToday = round1(madeToday - soldToday - batteryToday - carToday);

export const wentTo = { sold: soldToday, battery: batteryToday, house: houseToday, car: carToday };

/* ── right now ── */
export const battery = { percent: 94, fullBy: "3 pm" };
export const car = { percent: 62, km: 186, planned: "Starts 9 pm", ready: "80% by 4:30 pm", power: 3.6 };

/** power going to the grid, hour by hour; the last one drops while the car charges */
export const soldPower = (charging: boolean) => [...SOLD.slice(0, -1), round1(SOLD[SOLD.length - 1] - (charging ? car.power : 0))];
export const earnedPerHour = (kw: number) => kw * SELL;

/* ── day by day ── */
export type Day = { id: string; day: string; short: string; weather: string; made: number; used: number; bought: number; sold: number };
/** oldest first; the last one is today, up to 2 pm */
export const DAYS: Day[] = [
  { id: "06-13", day: "Sat 13 June", short: "Sat", weather: "Sunny", made: 39.8, used: 25.2, bought: 0, sold: 14.0 },
  { id: "06-14", day: "Sun 14 June", short: "Sun", weather: "Cloudy", made: 21.6, used: 24.9, bought: 2.1, sold: 0.4 },
  { id: "06-15", day: "Mon 15 June", short: "Mon", weather: "Mixed", made: 30.2, used: 20.7, bought: 0.3, sold: 8.1 },
  { id: "06-16", day: "Tue 16 June", short: "Tue", weather: "Sunny", made: 40.4, used: 21.5, bought: 0, sold: 18.2 },
  { id: "06-17", day: "Wed 17 June", short: "Wed", weather: "Sunny", made: 40.9, used: 22.8, bought: 0, sold: 18.3 },
  { id: "06-18", day: "Thu 18 June", short: "Thu", weather: "Mixed", made: 28.3, used: 21.9, bought: 0.5, sold: 7.4 },
  { id: "06-19", day: "Fri 19 June", short: "Fri", weather: "Cloudy", made: 19.7, used: 23.4, bought: 1.9, sold: 0.2 },
  { id: "06-20", day: "Sat 20 June", short: "Sat", weather: "Sunny", made: 41.2, used: 24.6, bought: 0, sold: 15.2 },
  { id: "06-21", day: "Sun 21 June", short: "Sun", weather: "Sunny", made: 38.0, used: 27.5, bought: 0.3, sold: 10.9 },
  { id: "06-22", day: "Mon 22 June", short: "Mon", weather: "Mixed", made: 29.6, used: 21.8, bought: 0.6, sold: 8.2 },
  { id: "06-23", day: "Tue 23 June", short: "Tue", weather: "Rain", made: 9.8, used: 20.4, bought: 6.1, sold: 0 },
  { id: "06-24", day: "Wed 24 June", short: "Wed", weather: "Cloudy", made: 24.5, used: 21.1, bought: 1.4, sold: 1.2 },
  { id: "06-25", day: "Thu 25 June", short: "Thu", weather: "Sunny", made: 39.3, used: 22.0, bought: 0.2, sold: 16.6 },
  { id: "06-26", day: "Today, to 2 pm", short: "Fri", weather: "Sunny", made: madeToday, used: usedToday, bought: 0, sold: soldToday },
];
export const extraOf = (d: Day) => round1(d.made - d.used);
/** power they did not have to buy, plus what they sold, in dollars */
export const savedOf = (d: Day) => (d.used - d.bought) * BUY + d.sold * SELL;

export const WEEK = DAYS.slice(-7);
export const extraWeek = round1(sum(WEEK.map(extraOf)));
export const savedWeek = WEEK.map(savedOf);
export const savedToday = savedWeek[savedWeek.length - 1];
export const savedWeekTotal = sum(savedWeek);

/* ── what uses it ── */
export type Device = { id: string; name: string; room: string; now: number; today: number };
/** most used first; adds up to everything used today and to the 0.6 kW the house takes now */
const DEVICES: Device[] = [
  { id: "heat", name: "Heat pump", room: "Utility room", now: 0.2, today: 3.6 },
  { id: "car", name: "Car", room: "Driveway", now: 0, today: carToday },
  { id: "oven", name: "Oven and hob", room: "Kitchen", now: 0, today: 1.9 },
  { id: "fridge", name: "Fridge", room: "Kitchen", now: 0.1, today: 1.1 },
  { id: "washer", name: "Washing", room: "Utility room", now: 0, today: 1.0 },
  { id: "dishes", name: "Dishwasher", room: "Kitchen", now: 0, today: 0.9 },
  { id: "screens", name: "TV and laptops", room: "Living room", now: 0.2, today: 0.7 },
  { id: "lights", name: "Lights", room: "Whole house", now: 0, today: 0.5 },
  { id: "router", name: "Router and standby", room: "Whole house", now: 0.1, today: 0.5 },
];
export const devices = (charging: boolean) => DEVICES.map((d) => (d.id === "car" && charging ? { ...d, now: car.power } : d));
const TOP = 5;
export const BIGGEST = [
  ...DEVICES.slice(0, TOP).map((d) => ({ label: d.name, value: d.today })),
  { label: "The rest", value: round1(sum(DEVICES.slice(TOP).map((d) => d.today))) },
];

/* ── how numbers read ── */
export const one = (n: number) => n.toFixed(1);
export const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1)}`;
export const dollars = (n: number) => `$${n.toFixed(2)}`;

/* what a kind of day usually makes, from the two weeks above */
export const BY_WEATHER = ["Sunny", "Mixed", "Cloudy", "Rain"].map((name) => { const days = DAYS.filter((d) => d.weather === name); return { name, days: days.length, value: round1(sum(days.map((d) => d.made)) / days.length) }; });
export const savedAll = sum(DAYS.map(savedOf));
export const boughtAll = round1(sum(DAYS.map((d) => d.bought)));
/** kW a device takes while it runs, for one that is switched on by hand */
export const RUNS: Record<string, number> = { heat: 0.2, car: car.power, oven: 1.8, fridge: 0.1, washer: 1.1, dishes: 1.3, screens: 0.2, lights: 0.1, router: 0.1 };
/** hours as numbers: when each job runs, and when the panels cover it */
export const JOBS = [
  { id: "washer", name: "Washing", start: 14.5, end: 16.5, sun: true },
  { id: "dishes", name: "Dishwasher", start: 16.5, end: 18, sun: true },
  { id: "car", name: "Car", start: 21, end: 24, sun: false },
  { id: "heat", name: "Heat pump", start: 15, end: 17, sun: true },
];
export const SUN = { from: 8, to: 20 };
