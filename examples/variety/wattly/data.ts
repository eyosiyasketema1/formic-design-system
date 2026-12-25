/* A sample Friday for one house: 7.4 kW of panels, a 13.5 kWh battery and a
   car with a 64 kWh pack. Every total on the screens is worked out from the
   hours here, so they cannot disagree. Hour 0 is midnight to 1 am. */
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
export const kwh = (n: number) => `${n.toFixed(1)} kWh`;
export const kw = (n: number) => `${n.toFixed(1)} kW`;
export const usd = (n: number) => `$${n.toFixed(2)}`;

export const NOW = 14;
export const HOURS = ["12am", "1am", "2am", "3am", "4am", "5am", "6am", "7am", "8am", "9am", "10am", "11am", "12pm", "1pm"];
export const MADE = [0, 0, 0, 0, 0, 0, 0.2, 0.7, 1.6, 2.7, 3.8, 4.6, 5.1, 5.2];
export const USED = [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.6, 1.8, 1.4, 0.6, 0.5, 0.7, 1.6, 1.1];
/* what the battery took from the sun in each hour; the rest of the spare sun was sold */
const STORED = [0, 0, 0, 0, 0, 0, 0, 0, 0.2, 1.0, 1.2, 1.2, 1.2, 1.5];

export const made = sum(MADE);   // 23.9
export const used = sum(USED);   // 10.1
const spare = MADE.map((m, i) => m - USED[i]);
export const sold = sum(spare.filter((s) => s > 0)) - sum(STORED); // 10.8
export const saved = { notBought: used * 0.3, soldFor: sold * 0.1 }; // no power bought today

/* this minute, kW: 1.1 + 1.5 + 2.6 = 5.2 */
export const now = { sun: 5.2, house: 1.1, battery: 1.5, spare: 2.6 };

export const BATTERY = { size: 13.5 };
const START = 7.5;
export const LEVEL = spare.reduce<number[]>((list, s, i) => [...list, list[i] + (s < 0 ? s : STORED[i])], [START]); // ends at 10.5
export const LEVEL_LABELS = [...HOURS, "2pm"];
export const inBattery = LEVEL[LEVEL.length - 1];
export const batteryPercent = Math.round((inBattery / BATTERY.size) * 100); // 78

/* the forecast: 17 kWh more sun, of which 8 are spare for the car */
export const later = { sun: 17.2, forCar: 8 };
export const CAR = { size: 64, percent: 46, kmPerKwh: 6.25 };
export const carKm = Math.round((CAR.size * CAR.percent * CAR.kmPerKwh) / 100); // 184
export const carAfter = Math.floor(CAR.percent + (later.forCar / CAR.size) * 100); // 58
export const carExtraKm = later.forCar * CAR.kmPerKwh; // 50

/* share of each day's use that came from the roof or the battery */
export const WEEK = { days: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"], own: [96, 91, 100, 47, 83, 98, 100], rainy: 3 };

/* 14.2 + 6.1 + 3.6 = 23.9 */
export const ROOF = [{ label: "South, 10 panels", value: 14.2 }, { label: "East, 5 panels", value: 6.1 }, { label: "West, 3 panels", value: 3.6 }];

export type Charge = { id: string; when: string; added: number; sun: number; cost: number };
/* cost: the part that was not sun, at $0.30 a kWh */
export const CHARGES: Charge[] = [
  { id: "wed", when: "Wednesday", added: 9, sun: 100, cost: 0 },
  { id: "tue", when: "Tuesday", added: 15, sun: 20, cost: 3.6 },
  { id: "sun", when: "Sunday", added: 12, sun: 100, cost: 0 },
  { id: "sat", when: "Saturday", added: 10, sun: 90, cost: 0.3 },
];
