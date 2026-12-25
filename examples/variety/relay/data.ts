/* A sample afternoon at Relay Couriers. Replace with the real feed: the screen
   takes both lists as they are, and works out who is late and who is free. */
export type Stage = "waiting" | "collecting" | "riding" | "delivered";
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
export type Rider = { name: string; near: string };

const at = (hour: number, minute: number) => hour * 60 + minute;

export const NOW = at(14, 40);
/** delivered today before the ones listed below */
export const DELIVERED_EARLIER = 38;

export const RIDERS: Rider[] = [
  { name: "Leo Marsh", near: "Harbour" },
  { name: "Tess Novak", near: "Old Town" },
  { name: "Sam Adeyemi", near: "Station Road" },
  { name: "Mina Okafor", near: "Northgate" },
  { name: "Omar Haddad", near: "Riverside" },
  { name: "Priya Nair", near: "Mill Lane" },
  { name: "Jonas Weber", near: "University" },
  { name: "Elena Ruiz", near: "Market Square" },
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
