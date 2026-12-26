/* A sample afternoon at Relay Couriers. Replace with the real feed: the screen
   takes both lists as they are, and works out who is late and who is free. */
export type Stage = "waiting" | "collecting" | "riding" | "delivered";
export const STAGES: { key: Stage; title: string }[] = [
  { key: "waiting", title: "No rider yet" },
  { key: "collecting", title: "Collecting" },
  { key: "riding", title: "On the bike" },
  { key: "delivered", title: "Delivered" },
];
export type Parcel = {
  id: string;
  what: string;
  from: string;
  to: string;
  /** minutes since midnight */
  due: number;
  stage: Stage;
  rider?: string;
  /** minutes since midnight, once delivered */
  done?: number;
};
/** a rider on shift today; `near` is where they are now */
export type Rider = { name: string; near: string; /** delivered so far today */ done: number; km: number; /** hours as numbers: 9.5 is 9:30 */ trips: [string, number, number][] };

const at = (hour: number, minute: number) => hour * 60 + minute;

export const NOW = at(14, 40);
/** delivered today before the ones listed below */
export const DELIVERED_EARLIER = 38;

export const RIDERS: Rider[] = [
  { name: "Leo Marsh", near: "Harbour", done: 6, km: 31, trips: [["Old Town", 9, 9.7], ["Riverside", 10.1, 11], ["Harbour", 12.2, 13], ["Camera kit", 13.5, 14.35]] },
  { name: "Tess Novak", near: "Old Town", done: 7, km: 28, trips: [["Mill Lane", 9.2, 9.9], ["Station Road", 10.4, 11.1], ["Northgate", 11.6, 12.3], ["Blood samples", 13.9, 14.53]] },
  { name: "Sam Adeyemi", near: "Station Road", done: 5, km: 24, trips: [["University", 9.5, 10.3], ["Old Town", 11, 11.8], ["Tender documents", 13.4, 14.15]] },
  { name: "Mina Okafor", near: "Northgate", done: 4, km: 22, trips: [["Riverside", 9.1, 10], ["Harbour", 11.2, 12.1], ["Signed contract", 14, 15]] },
  { name: "Omar Haddad", near: "Riverside", done: 5, km: 26, trips: [["Station Road", 9.8, 10.6], ["Mill Lane", 11.5, 12.2], ["Flowers", 14.3, 15.1]] },
  { name: "Priya Nair", near: "Mill Lane", done: 4, km: 19, trips: [["Market Square", 10, 10.7], ["University", 11.4, 12.4], ["Dental crowns", 13.4, 14.9]] },
  { name: "Jonas Weber", near: "University", done: 6, km: 33, trips: [["Harbour", 9, 10], ["Northgate", 10.5, 11.4], ["Office keys", 13.7, 14.8], ["Fabric rolls", 14.9, 15.5]] },
  { name: "Elena Ruiz", near: "Market Square", done: 4, km: 21, trips: [["Old Town", 9.6, 10.2], ["Riverside", 12, 12.9], ["Team lunch", 14.1, 15]] },
];

export const PARCELS: Parcel[] = [
  { id: "2148", what: "Court papers", from: "Harbour", to: "Old Town", due: at(13, 50), stage: "waiting" },
  { id: "2153", what: "Lens samples", from: "Station Road", to: "University", due: at(14, 25), stage: "waiting" },
  { id: "2160", what: "Birthday cake", from: "Market Square", to: "Mill Lane", due: at(15, 10), stage: "waiting" },
  { id: "2162", what: "Passport", from: "Old Town", to: "Northgate", due: at(15, 45), stage: "waiting" },
  { id: "2154", what: "Signed contract", from: "Northgate", to: "Harbour", due: at(14, 30), stage: "collecting", rider: "Mina Okafor" },
  { id: "2158", what: "Flowers", from: "Riverside", to: "Station Road", due: at(15, 0), stage: "collecting", rider: "Omar Haddad" },
  { id: "2149", what: "Dental crowns", from: "Mill Lane", to: "Riverside", due: at(14, 5), stage: "riding", rider: "Priya Nair" },
  { id: "2155", what: "Office keys", from: "University", to: "Market Square", due: at(14, 35), stage: "riding", rider: "Jonas Weber" },
  { id: "2156", what: "Team lunch", from: "Market Square", to: "Harbour", due: at(14, 50), stage: "riding", rider: "Elena Ruiz" },
  { id: "2157", what: "Fabric rolls", from: "University", to: "Old Town", due: at(14, 55), stage: "riding", rider: "Jonas Weber" },
  { id: "2151", what: "Blood samples", from: "Old Town", to: "University", due: at(14, 40), stage: "delivered", rider: "Tess Novak", done: at(14, 32) },
  { id: "2147", what: "Camera kit", from: "Riverside", to: "Harbour", due: at(14, 10), stage: "delivered", rider: "Leo Marsh", done: at(14, 21) },
  { id: "2150", what: "Tender documents", from: "Mill Lane", to: "Station Road", due: at(14, 15), stage: "delivered", rider: "Sam Adeyemi", done: at(14, 9) },
];

/** delivered in each hour today: 41 by now, with the riders' own counts adding up to the same */
export const BY_HOUR = [{ label: "9 am", done: 5, late: 0 }, { label: "10 am", done: 9, late: 1 }, { label: "11 am", done: 8, late: 1 }, { label: "12 pm", done: 6, late: 2 }, { label: "1 pm", done: 7, late: 2 }, { label: "2 pm", done: 6, late: 1 }];
/** minutes from door to door, on average, for each part of town */
export const BY_AREA = [{ label: "Harbour", value: 48 }, { label: "University", value: 41 }, { label: "Northgate", value: 37 }, { label: "Riverside", value: 33 }, { label: "Old Town", value: 26 }, { label: "Market Square", value: 22 }];
/** the last five weekdays: how many of a hundred came on time */
export const ON_TIME = [{ label: "Mon", value: 91 }, { label: "Tue", value: 88 }, { label: "Wed", value: 93 }, { label: "Thu", value: 86 }, { label: "Today", value: 83 }];
export const minutesLate = (p: Parcel) => Math.max(0, (p.done ?? NOW) - p.due);
export const lateText = (p: Parcel) => `${minutesLate(p)} min late`;
