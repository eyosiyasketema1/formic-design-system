/* Sample data. The day is Monday 16 November 2026; eight weeks of the autumn
   term are done, two lessons and one quiz a week. Everything on the screen is
   counted from the pupils below, so the figures always add up. */
export type SchoolClass = { id: string; name: string; teacher: string; days: string; next: string; time: string; room: string };
export type Pupil = {
  id: string;
  name: string;
  classId: string;
  /** one quiz a week, in percent, oldest first */
  quizzes: number[];
  /** lessons missed in each of those weeks, out of two */
  missed: number[];
};
export type Status = "behind" | "steady" | "well";

export const TODAY = "Monday, 16 November";
export const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
export const LESSONS_SO_FAR = 16;
export const PASS_MARK = 60;
export const GOOD_MARK = 80;

export const CLASSES: SchoolClass[] = [
  { id: "english-a2", name: "English A2", teacher: "Hana Worku", days: "Mon and Wed", next: "tonight", time: "6 pm", room: "Room 1" },
  { id: "english-b1", name: "English B1", teacher: "Daniel Assefa", days: "Mon and Wed", next: "tonight", time: "7:30 pm", room: "Room 2" },
  { id: "french-a1", name: "French A1", teacher: "Claire Morel", days: "Tue and Thu", next: "tomorrow", time: "6 pm", room: "Room 1" },
  { id: "amharic-a1", name: "Amharic A1", teacher: "Selam Tadesse", days: "Tue and Thu", next: "tomorrow", time: "7:30 pm", room: "Room 2" },
];

export const PUPILS: Pupil[] = [
  { id: "marta-tilahun", name: "Marta Tilahun", classId: "english-a2", quizzes: [83, 86, 91, 94, 90, 93, 94, 94], missed: [0, 0, 0, 0, 0, 1, 0, 0] },
  { id: "biruk-lemma", name: "Biruk Lemma", classId: "english-a2", quizzes: [64, 62, 61, 55, 46, 48, 38, 33], missed: [0, 1, 0, 0, 0, 0, 2, 1] },
  { id: "saron-desta", name: "Saron Desta", classId: "english-a2", quizzes: [73, 64, 64, 59, 58, 55, 49, 50], missed: [0, 0, 1, 2, 0, 2, 1, 0] },
  { id: "yared-gebre", name: "Yared Gebre", classId: "english-a2", quizzes: [87, 92, 91, 87, 84, 88, 89, 93], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "liya-mekonnen", name: "Liya Mekonnen", classId: "english-a2", quizzes: [68, 76, 78, 75, 75, 76, 82, 78], missed: [1, 0, 0, 1, 0, 0, 0, 0] },
  { id: "natnael-abera", name: "Natnael Abera", classId: "english-a2", quizzes: [90, 90, 88, 89, 96, 90, 87, 94], missed: [0, 0, 0, 0, 0, 1, 0, 0] },
  { id: "hiwot-alemu", name: "Hiwot Alemu", classId: "english-a2", quizzes: [82, 85, 84, 90, 90, 84, 86, 90], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "eyob-girma", name: "Eyob Girma", classId: "english-a2", quizzes: [62, 62, 56, 55, 55, 48, 46, 47], missed: [0, 0, 1, 0, 1, 1, 1, 0] },
  { id: "ruth-tesfaye", name: "Ruth Tesfaye", classId: "english-a2", quizzes: [74, 71, 82, 75, 75, 78, 75, 76], missed: [0, 0, 0, 0, 0, 0, 0, 1] },
  { id: "kaleb-haile", name: "Kaleb Haile", classId: "english-a2", quizzes: [74, 68, 68, 72, 70, 71, 75, 75], missed: [0, 1, 0, 0, 0, 0, 0, 0] },
  { id: "mimi-wolde", name: "Mimi Wolde", classId: "english-a2", quizzes: [56, 56, 57, 59, 59, 56, 56, 53], missed: [0, 0, 1, 0, 2, 0, 0, 1] },
  { id: "tigist-bekele", name: "Tigist Bekele", classId: "english-a2", quizzes: [70, 71, 75, 78, 75, 81, 79, 84], missed: [0, 0, 0, 0, 0, 1, 0, 1] },
  { id: "abel-shiferaw", name: "Abel Shiferaw", classId: "english-b1", quizzes: [86, 88, 91, 84, 86, 84, 88, 83], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "bethel-negash", name: "Bethel Negash", classId: "english-b1", quizzes: [71, 67, 67, 68, 73, 75, 74, 73], missed: [0, 0, 0, 0, 1, 0, 0, 0] },
  { id: "dawit-solomon", name: "Dawit Solomon", classId: "english-b1", quizzes: [75, 81, 72, 78, 77, 75, 79, 77], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "feven-asrat", name: "Feven Asrat", classId: "english-b1", quizzes: [72, 72, 70, 73, 76, 72, 81, 78], missed: [0, 0, 0, 0, 1, 0, 0, 0] },
  { id: "henok-tadele", name: "Henok Tadele", classId: "english-b1", quizzes: [76, 70, 62, 55, 52, 47, 46, 43], missed: [0, 0, 0, 0, 0, 1, 2, 2] },
  { id: "jerusalem-ayele", name: "Jerusalem Ayele", classId: "english-b1", quizzes: [73, 75, 72, 74, 71, 69, 67, 73], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "kidist-mulu", name: "Kidist Mulu", classId: "english-b1", quizzes: [84, 85, 88, 94, 97, 96, 92, 98], missed: [0, 0, 1, 0, 0, 0, 0, 0] },
  { id: "leul-berhanu", name: "Leul Berhanu", classId: "english-b1", quizzes: [68, 73, 78, 70, 71, 76, 77, 71], missed: [0, 0, 0, 0, 0, 1, 0, 0] },
  { id: "meron-zewdu", name: "Meron Zewdu", classId: "english-b1", quizzes: [67, 64, 62, 62, 63, 59, 59, 56], missed: [1, 0, 0, 1, 1, 0, 0, 1] },
  { id: "nahom-kebede", name: "Nahom Kebede", classId: "english-b1", quizzes: [82, 88, 89, 87, 86, 89, 93, 85], missed: [0, 0, 0, 1, 0, 0, 0, 0] },
  { id: "rahel-amare", name: "Rahel Amare", classId: "english-b1", quizzes: [73, 72, 74, 70, 70, 71, 76, 74], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "samuel-fikru", name: "Samuel Fikru", classId: "english-b1", quizzes: [74, 77, 73, 74, 77, 71, 75, 78], missed: [1, 0, 0, 1, 0, 0, 0, 0] },
  { id: "yodit-hagos", name: "Yodit Hagos", classId: "english-b1", quizzes: [75, 79, 72, 75, 77, 74, 74, 72], missed: [0, 0, 0, 0, 0, 1, 0, 0] },
  { id: "aron-yohannes", name: "Aron Yohannes", classId: "french-a1", quizzes: [84, 86, 83, 86, 84, 91, 89, 87], missed: [0, 1, 0, 0, 0, 0, 0, 0] },
  { id: "betty-seifu", name: "Betty Seifu", classId: "french-a1", quizzes: [77, 69, 67, 70, 66, 56, 55, 55], missed: [0, 0, 1, 0, 1, 0, 2, 0] },
  { id: "christian-taye", name: "Christian Taye", classId: "french-a1", quizzes: [86, 92, 88, 87, 93, 89, 94, 90], missed: [0, 0, 0, 1, 0, 1, 0, 0] },
  { id: "eden-mulatu", name: "Eden Mulatu", classId: "french-a1", quizzes: [68, 67, 71, 74, 75, 73, 70, 76], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "fitsum-regassa", name: "Fitsum Regassa", classId: "french-a1", quizzes: [50, 54, 51, 52, 47, 42, 48, 40], missed: [1, 1, 1, 0, 1, 2, 0, 0] },
  { id: "hanan-yusuf", name: "Hanan Yusuf", classId: "french-a1", quizzes: [72, 71, 78, 77, 80, 77, 77, 82], missed: [0, 0, 0, 0, 0, 0, 0, 1] },
  { id: "lidya-getachew", name: "Lidya Getachew", classId: "french-a1", quizzes: [88, 85, 90, 85, 88, 88, 91, 89], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "mikias-demeke", name: "Mikias Demeke", classId: "french-a1", quizzes: [82, 85, 90, 91, 91, 85, 91, 93], missed: [0, 0, 0, 0, 0, 0, 0, 1] },
  { id: "sofia-nuru", name: "Sofia Nuru", classId: "french-a1", quizzes: [72, 66, 72, 70, 68, 66, 67, 65], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "zelalem-worku", name: "Zelalem Worku", classId: "french-a1", quizzes: [71, 77, 79, 74, 78, 78, 83, 79], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "anna-keller", name: "Anna Keller", classId: "amharic-a1", quizzes: [74, 75, 74, 67, 68, 68, 67, 66], missed: [0, 0, 1, 0, 0, 0, 0, 0] },
  { id: "ben-osei", name: "Ben Osei", classId: "amharic-a1", quizzes: [82, 80, 84, 81, 76, 80, 79, 83], missed: [1, 0, 0, 0, 0, 0, 0, 0] },
  { id: "carla-rossi", name: "Carla Rossi", classId: "amharic-a1", quizzes: [76, 83, 74, 85, 78, 78, 81, 80], missed: [0, 1, 0, 0, 0, 0, 0, 0] },
  { id: "emma-lindqvist", name: "Emma Lindqvist", classId: "amharic-a1", quizzes: [74, 70, 69, 72, 73, 72, 65, 74], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "farid-haddad", name: "Farid Haddad", classId: "amharic-a1", quizzes: [73, 71, 67, 75, 71, 75, 76, 74], missed: [0, 0, 0, 0, 0, 1, 0, 0] },
  { id: "grace-mwangi", name: "Grace Mwangi", classId: "amharic-a1", quizzes: [83, 78, 73, 75, 77, 78, 77, 78], missed: [0, 0, 0, 0, 0, 0, 0, 1] },
  { id: "james-porter", name: "James Porter", classId: "amharic-a1", quizzes: [69, 65, 64, 60, 61, 55, 55, 48], missed: [0, 0, 0, 0, 1, 1, 0, 2] },
  { id: "julia-novak", name: "Julia Novak", classId: "amharic-a1", quizzes: [76, 71, 72, 78, 75, 77, 78, 78], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "lucas-meyer", name: "Lucas Meyer", classId: "amharic-a1", quizzes: [73, 77, 75, 72, 75, 74, 79, 79], missed: [0, 0, 1, 0, 0, 0, 0, 0] },
  { id: "maya-teferi", name: "Maya Teferi", classId: "amharic-a1", quizzes: [85, 87, 87, 81, 85, 83, 88, 89], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "nina-petrova", name: "Nina Petrova", classId: "amharic-a1", quizzes: [80, 84, 87, 89, 83, 86, 84, 86], missed: [0, 0, 0, 0, 0, 0, 0, 0] },
  { id: "omar-saleh", name: "Omar Saleh", classId: "amharic-a1", quizzes: [89, 89, 94, 95, 94, 92, 90, 96], missed: [0, 0, 0, 1, 0, 0, 0, 0] },
];

/* ── what the screens count from them ── */
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const mean = (values: number[]) => Math.round(sum(values) / Math.max(1, values.length));

/** the average of the last four quizzes, as it stood at the end of a week */
export const averageOf = (pupil: Pupil, week = WEEKS.length - 1) => mean(pupil.quizzes.slice(Math.max(0, week - 3), week + 1));
export const missedOf = (pupil: Pupil) => sum(pupil.missed);
export const firstName = (pupil: Pupil) => pupil.name.split(" ")[0];
export const classOf = (pupil: Pupil) => CLASSES.find((item) => item.id === pupil.classId) ?? CLASSES[0];
export const pupilsIn = (classId: string) => PUPILS.filter((pupil) => pupil.classId === classId);

export function statusOf(pupil: Pupil): Status {
  const average = averageOf(pupil);
  return average < PASS_MARK ? "behind" : average < GOOD_MARK ? "steady" : "well";
}
export const countOf = (status: Status) => PUPILS.filter((pupil) => statusOf(pupil) === status).length;
export const onTrackIn = (classId: string) => pupilsIn(classId).filter((pupil) => statusOf(pupil) !== "behind").length;

/** everyone, the pupil who needs help most first */
export const BY_NEED = [...PUPILS].sort((a, b) => averageOf(a) - averageOf(b));
export const BEHIND = BY_NEED.filter((pupil) => statusOf(pupil) === "behind");
/** how many were under the pass mark at the end of each week */
export const BEHIND_BY_WEEK = WEEKS.map((_, week) => PUPILS.filter((pupil) => averageOf(pupil, week) < PASS_MARK).length);
export const SCHOOL_AVERAGE = mean(PUPILS.map((pupil) => averageOf(pupil)));

export const classQuizAverages = (classId: string) => WEEKS.map((_, week) => mean(pupilsIn(classId).map((pupil) => pupil.quizzes[week])));
export function attendanceIn(classId: string) {
  const pupils = pupilsIn(classId);
  return Math.round(100 - (sum(pupils.map(missedOf)) / (pupils.length * LESSONS_SO_FAR)) * 100);
}

/** lessons attended in each week, in percent, for one class */
export const attendanceByWeek = (classId: string) => { const pupils = pupilsIn(classId); return WEEKS.map((_, week) => Math.round(100 - (sum(pupils.map((p) => p.missed[week])) / (pupils.length * 2)) * 100)); };
/** how far the average moved since the first four weeks */
export const movedOf = (pupil: Pupil) => averageOf(pupil) - averageOf(pupil, 3);
export const BY_MOVE = [...PUPILS].sort((a, b) => movedOf(b) - movedOf(a));
/** quiz marks this week, in steps of ten */
export const MARKS = [30, 40, 50, 60, 70, 80, 90].map((from) => ({ from, label: `${from}s`, count: PUPILS.filter((p) => { const last = p.quizzes[p.quizzes.length - 1]; return last >= from && last < from + 10; }).length }));
/* the evening lessons, Monday to Thursday, on the 24 hours of a day */
export const EVENINGS = ["Mon", "Tue", "Wed", "Thu"].map((day) => ({ day, lessons: CLASSES.filter((c) => c.days.includes(day)).map((c) => ({ ...c, start: c.time === "6 pm" ? 18 : 19.5 })) }));

/** what the list of pupils is narrowed to */
export type PupilFilter = { classId: string; status: Status | "all"; query: string };
export const NO_FILTER: PupilFilter = { classId: "all", status: "all", query: "" };
