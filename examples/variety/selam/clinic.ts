/* What the clinic's screens read: who is waiting and which rooms are free.
   SAMPLE_* is a believable morning, not real patients; replace it with the
   clinic's own records and pass them to the same screens. */
import { clock } from "@/formic/components/DayPlan";

export type RoomKind = "Consulting" | "Treatment" | "Ultrasound";
/** times are minutes since midnight */
export type Patient = {
  id: string;
  name: string;
  age: number;
  reason: string;
  note: string;
  needs: RoomKind;
  doctor: string;
  arrived: number;
  /** empty for a walk-in */
  booked?: number;
  allergies: string;
  lastVisit: string;
  phone: string;
};
export type Room = {
  id: string;
  name: string;
  kind: RoomKind;
  floor: string;
  /** empty when the room is free */
  use?: { patient: string; doctor: string; /** about when it is free again; unknown for someone just sent in */ until?: number };
};

const at = (hour: number, minute: number) => hour * 60 + minute;
export const timeOf = (minutes: number) => clock(minutes / 60);
export const waitOf = (patient: Patient, now: number) => Math.max(0, now - patient.arrived);

/** a wait longer than this is flagged; the clinic sets its own limit */
export const LONG_WAIT = 30;

export const isFree = (room: Room) => !room.use;
/** the busy room that is free soonest, of one kind or of any */
export const nextFree = (rooms: Room[], kind?: RoomKind) =>
  rooms
    .filter((room) => room.use?.until !== undefined && (!kind || room.kind === kind))
    .sort((a, b) => (a.use?.until ?? 0) - (b.use?.until ?? 0))[0];

export const SAMPLE_NOW = at(10, 40);

export const SAMPLE_PATIENTS: Patient[] = [
  { id: "p1", name: "Tigist Haile", age: 34, reason: "Dressing change", note: "Burn on the left hand, second dressing change this week.", needs: "Treatment", doctor: "Dr. Hana Girma", arrived: at(9, 52), booked: at(10, 0), allergies: "Penicillin", lastVisit: "22 December", phone: "0911 555 014" },
  { id: "p2", name: "Dawit Mekonnen", age: 52, reason: "Blood pressure", note: "Monthly blood pressure check, new tablets since November.", needs: "Consulting", doctor: "Dr. Samuel Tesfaye", arrived: at(10, 4), booked: at(10, 15), allergies: "None", lastVisit: "24 November", phone: "0911 555 027" },
  { id: "p3", name: "Meron Alemu", age: 28, reason: "Pregnancy scan", note: "Scan at 20 weeks, first visit with Dr. Liya.", needs: "Ultrasound", doctor: "Dr. Liya Bekele", arrived: at(10, 12), booked: at(10, 30), allergies: "None", lastVisit: "27 November", phone: "0911 555 033" },
  { id: "p4", name: "Yohannes Kebede", age: 61, reason: "Diabetes review", note: "Three-month review, brought a list of sugar readings.", needs: "Consulting", doctor: "Dr. Samuel Tesfaye", arrived: at(10, 19), booked: at(10, 30), allergies: "Sulfa drugs", lastVisit: "25 September", phone: "0911 555 048" },
  { id: "p5", name: "Kalkidan Tadesse", age: 7, reason: "Fever", note: "Fever since last night, here with a parent.", needs: "Consulting", doctor: "Dr. Hana Girma", arrived: at(10, 25), allergies: "None", lastVisit: "First visit", phone: "0911 555 052" },
  { id: "p6", name: "Abel Worku", age: 19, reason: "Ankle injury", note: "Twisted the right ankle at football this morning.", needs: "Treatment", doctor: "Dr. Hana Girma", arrived: at(10, 31), allergies: "None", lastVisit: "First visit", phone: "0911 555 066" },
  { id: "p7", name: "Rahel Desta", age: 45, reason: "Test results", note: "Results of Monday's blood test are ready to discuss.", needs: "Consulting", doctor: "Dr. Samuel Tesfaye", arrived: at(10, 36), booked: at(10, 50), allergies: "Latex", lastVisit: "21 December", phone: "0911 555 071" },
];

export const SAMPLE_ROOMS: Room[] = [
  { id: "r1", name: "Room 1", kind: "Consulting", floor: "Ground floor", use: { patient: "Getachew Lemma", doctor: "Dr. Samuel Tesfaye", until: at(10, 50) } },
  { id: "r2", name: "Room 2", kind: "Consulting", floor: "Ground floor" },
  { id: "r3", name: "Room 3", kind: "Treatment", floor: "Ground floor" },
  { id: "r4", name: "Room 4", kind: "Treatment", floor: "Ground floor", use: { patient: "Bethlehem Assefa", doctor: "Dr. Hana Girma", until: at(10, 45) } },
  { id: "r5", name: "Room 5", kind: "Ultrasound", floor: "First floor", use: { patient: "Hiwot Negash", doctor: "Dr. Liya Bekele", until: at(10, 55) } },
  { id: "r6", name: "Room 6", kind: "Consulting", floor: "First floor", use: { patient: "Kidus Solomon", doctor: "Dr. Nahom Abera", until: at(11, 5) } },
  { id: "r7", name: "Room 7", kind: "Consulting", floor: "First floor" },
];

/* the morning so far, room by room: visits that ended, in minutes since midnight */
export const DONE: Record<string, { patient: string; from: number; to: number }[]> = {
  r1: [{ patient: "Sara Tilahun", from: at(8, 5), to: at(8, 40) }, { patient: "Bereket Asfaw", from: at(9, 0), to: at(9, 50) }],
  r2: [{ patient: "Lidya Shiferaw", from: at(8, 30), to: at(9, 15) }, { patient: "Tewodros Gebre", from: at(9, 35), to: at(10, 25) }],
  r3: [{ patient: "Mulu Ayele", from: at(8, 10), to: at(8, 50) }, { patient: "Henok Tadesse", from: at(9, 10), to: at(9, 45) }],
  r4: [{ patient: "Saba Yohannes", from: at(8, 45), to: at(9, 30) }],
  r5: [{ patient: "Feven Assefa", from: at(8, 20), to: at(9, 0) }, { patient: "Rahel Girma", from: at(9, 20), to: at(10, 5) }],
  r6: [{ patient: "Daniel Wolde", from: at(8, 0), to: at(9, 5) }],
  r7: [{ patient: "Aster Mengesha", from: at(9, 0), to: at(9, 40) }],
};
export const STARTED: Record<string, number> = { r1: at(10, 5), r4: at(9, 55), r5: at(10, 20), r6: at(9, 30) };
export const seenToday = Object.values(DONE).flat().length;
/* how long people waited, on average, by the half hour they came in */
export const WAITS = [{ label: "8 am", value: 6 }, { label: "8:30", value: 11 }, { label: "9 am", value: 18 }, { label: "9:30", value: 27 }, { label: "10 am", value: 32 }, { label: "10:30", value: 24 }];
