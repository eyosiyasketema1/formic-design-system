/* A sample of Abugida Academy's own books: week 11 of a 14 week term, invented
   pupils and teachers. Every figure on every page is counted from PUPILS, so
   replacing these rows with the school's real ones changes the whole app. */

export const WEEK = 11;
export const TERM_WEEKS = 14;
export const LESSONS_HELD = 22; // two a week
export const BEHIND_UNDER = 60;
export const WATCH_UNDER = 70;

export type Skill = "Reading" | "Writing" | "Speaking" | "Listening";
export const SKILLS: Skill[] = ["Reading", "Writing", "Speaking", "Listening"];

export type SchoolClass = { id: string; name: string; teacher: string; days: string; slots: string[] };
export const CLASSES: SchoolClass[] = [
  { id: "amh1", name: "Amharic 1", teacher: "Almaz Tefera", days: "Mon and Wed", slots: ["Tue, 5:30 pm", "Thu, 5:30 pm", "Sat, 11:00 am"] },
  { id: "amh2", name: "Amharic 2", teacher: "Getu Woldemariam", days: "Tue and Thu", slots: ["Mon, 5:00 pm", "Wed, 5:00 pm", "Sat, 12:00 pm"] },
  { id: "amh3", name: "Amharic 3", teacher: "Almaz Tefera", days: "Tue and Fri", slots: ["Tue, 5:30 pm", "Thu, 5:30 pm", "Sat, 11:00 am"] },
  { id: "tig1", name: "Tigrinya 1", teacher: "Letay Gebremedhin", days: "Mon and Thu", slots: ["Tue, 4:30 pm", "Fri, 4:30 pm", "Sat, 10:00 am"] },
  { id: "tig2", name: "Tigrinya 2", teacher: "Letay Gebremedhin", days: "Wed and Sat", slots: ["Tue, 4:30 pm", "Fri, 4:30 pm", "Sat, 1:00 pm"] },
  { id: "hin1", name: "Hindi 1", teacher: "Sunita Rathore", days: "Mon and Fri", slots: ["Wed, 5:15 pm", "Thu, 5:15 pm", "Sun, 11:00 am"] },
  { id: "hin2", name: "Hindi 2", teacher: "Vikram Bose", days: "Wed and Fri", slots: ["Mon, 6:00 pm", "Tue, 6:00 pm", "Sun, 12:00 pm"] },
];

/* name, class, one quiz a week in percent (weeks 1 to 11), lessons attended,
   homework handed in, the skill the teacher marks lowest */
type Row = [name: string, classId: string, quizzes: number[], attended: number, homework: number, weakest: Skill];
const ROWS: Row[] = [
  ["Abel Tadesse", "amh1", [72, 62, 71, 72, 66, 72, 73, 69, 79, 81, 78], 22, 8, "Speaking"],
  ["Bethel Girma", "amh1", [76, 78, 71, 77, 78, 81, 81, 77, 80, 82, 87], 22, 9, "Reading"],
  ["Caleb Worku", "amh1", [60, 64, 72, 73, 71, 69, 74, 74, 73, 73, 68], 19, 10, "Listening"],
  ["Dagim Alemu", "amh1", [82, 78, 79, 88, 79, 83, 89, 93, 86, 84, 82], 20, 11, "Speaking"],
  ["Eden Fikru", "amh1", [86, 91, 87, 89, 91, 88, 95, 91, 88, 96, 94], 22, 10, "Speaking"],
  ["Feven Assefa", "amh1", [73, 63, 69, 68, 65, 66, 72, 68, 80, 78, 81], 20, 8, "Speaking"],
  ["Hanna Mulugeta", "amh1", [70, 79, 71, 75, 74, 74, 67, 71, 73, 81, 77], 19, 10, "Reading"],
  ["Kidus Bekele", "amh1", [71, 73, 69, 68, 72, 68, 65, 63, 62, 58, 62], 19, 9, "Writing"],
  ["Liya Demissie", "amh1", [60, 58, 55, 52, 57, 48, 50, 51, 50, 47, 42], 14, 4, "Writing"],
  ["Mahlet Zewde", "amh1", [76, 69, 77, 77, 77, 80, 77, 75, 78, 75, 76], 21, 8, "Speaking"],
  ["Natan Kebede", "amh1", [74, 75, 66, 72, 69, 70, 63, 70, 71, 64, 59], 20, 6, "Reading"],
  ["Ruth Getachew", "amh1", [87, 85, 83, 88, 92, 97, 90, 90, 90, 89, 97], 22, 8, "Speaking"],
  ["Saron Wolde", "amh1", [71, 72, 68, 71, 70, 71, 67, 70, 64, 67, 66], 20, 8, "Listening"],
  ["Yonas Taye", "amh1", [84, 83, 82, 82, 93, 88, 93, 88, 90, 97, 98], 19, 10, "Speaking"],
  ["Amen Teshome", "amh2", [70, 77, 77, 77, 81, 81, 83, 77, 86, 82, 84], 19, 8, "Reading"],
  ["Betty Lemma", "amh2", [85, 78, 85, 86, 90, 82, 87, 86, 83, 86, 89], 19, 11, "Speaking"],
  ["Biruk Haile", "amh2", [71, 77, 77, 66, 75, 71, 70, 63, 62, 60, 52], 13, 4, "Listening"],
  ["Dawit Negash", "amh2", [65, 68, 62, 59, 56, 52, 53, 47, 55, 47, 42], 16, 6, "Reading"],
  ["Elsa Mengistu", "amh2", [64, 71, 65, 57, 59, 54, 57, 56, 58, 44, 46], 14, 6, "Speaking"],
  ["Henok Desta", "amh2", [76, 72, 69, 62, 70, 70, 63, 67, 66, 63, 65], 19, 6, "Reading"],
  ["Kaleb Shiferaw", "amh2", [67, 71, 60, 64, 61, 65, 60, 72, 66, 64, 64], 18, 9, "Listening"],
  ["Lulit Ayele", "amh2", [85, 92, 87, 85, 93, 90, 83, 90, 88, 85, 97], 21, 8, "Writing"],
  ["Meron Abate", "amh2", [72, 69, 79, 65, 74, 72, 80, 74, 75, 77, 72], 22, 11, "Writing"],
  ["Nahom Tesfaye", "amh2", [86, 76, 78, 80, 79, 79, 79, 76, 73, 77, 81], 20, 8, "Speaking"],
  ["Selam Birhanu", "amh2", [68, 64, 63, 64, 69, 68, 60, 65, 68, 69, 67], 17, 8, "Writing"],
  ["Tsion Mekonnen", "amh2", [86, 84, 75, 80, 84, 82, 80, 81, 91, 79, 84], 20, 11, "Writing"],
  ["Yared Gebre", "amh2", [63, 71, 67, 63, 63, 59, 66, 61, 55, 55, 51], 14, 4, "Writing"],
  ["Aster Molla", "amh3", [72, 77, 81, 81, 76, 73, 78, 77, 84, 84, 79], 21, 8, "Listening"],
  ["Bemnet Tilahun", "amh3", [67, 70, 67, 70, 74, 72, 75, 76, 76, 72, 78], 21, 10, "Reading"],
  ["Daniel Eshetu", "amh3", [70, 68, 68, 67, 71, 66, 65, 65, 65, 63, 66], 20, 6, "Writing"],
  ["Fasika Belay", "amh3", [70, 72, 74, 74, 66, 72, 78, 74, 74, 77, 76], 19, 11, "Speaking"],
  ["Hermela Sisay", "amh3", [67, 79, 77, 79, 76, 80, 75, 79, 73, 78, 72], 19, 11, "Writing"],
  ["Leul Admasu", "amh3", [68, 59, 56, 57, 58, 58, 66, 56, 54, 55, 49], 15, 5, "Speaking"],
  ["Mikael Yimer", "amh3", [68, 70, 70, 70, 75, 77, 75, 79, 72, 81, 73], 21, 10, "Writing"],
  ["Nardos Kassa", "amh3", [75, 76, 72, 73, 76, 83, 81, 76, 75, 81, 71], 21, 10, "Speaking"],
  ["Rediet Abera", "amh3", [89, 86, 89, 91, 85, 87, 96, 86, 90, 94, 86], 20, 11, "Writing"],
  ["Samuel Zeleke", "amh3", [83, 88, 84, 86, 90, 88, 89, 89, 93, 88, 93], 20, 11, "Listening"],
  ["Tinsae Gizaw", "amh3", [67, 72, 72, 69, 76, 68, 69, 69, 68, 71, 71], 18, 7, "Listening"],
  ["Adiam Tekle", "tig1", [64, 65, 67, 70, 65, 69, 64, 67, 63, 68, 64], 20, 8, "Listening"],
  ["Awet Hagos", "tig1", [68, 69, 63, 65, 63, 62, 50, 52, 47, 49, 51], 17, 6, "Writing"],
  ["Bereket Gebru", "tig1", [70, 68, 75, 74, 74, 72, 66, 75, 71, 79, 75], 21, 8, "Reading"],
  ["Delina Araya", "tig1", [72, 70, 72, 73, 78, 70, 71, 71, 71, 80, 77], 21, 10, "Listening"],
  ["Ermias Kidane", "tig1", [81, 76, 77, 80, 78, 88, 83, 84, 85, 91, 86], 22, 9, "Reading"],
  ["Filmon Berhe", "tig1", [81, 80, 85, 85, 83, 83, 85, 90, 90, 88, 88], 21, 8, "Listening"],
  ["Helen Weldu", "tig1", [74, 76, 67, 82, 85, 85, 82, 77, 84, 84, 89], 20, 8, "Reading"],
  ["Kisanet Abraha", "tig1", [67, 70, 78, 71, 66, 71, 68, 75, 72, 74, 64], 19, 8, "Speaking"],
  ["Luam Tsegay", "tig1", [75, 69, 73, 66, 62, 55, 57, 57, 48, 51, 42], 13, 5, "Listening"],
  ["Merhawi Zeray", "tig1", [66, 73, 73, 68, 67, 67, 66, 62, 64, 66, 67], 18, 9, "Listening"],
  ["Rahwa Kahsay", "tig1", [82, 84, 99, 88, 86, 89, 89, 90, 96, 84, 90], 19, 10, "Writing"],
  ["Senait Fisseha", "tig1", [82, 85, 82, 89, 91, 88, 90, 96, 87, 85, 97], 22, 9, "Listening"],
  ["Yohana Mebrahtu", "tig1", [84, 88, 84, 87, 84, 85, 86, 90, 82, 93, 91], 21, 11, "Listening"],
  ["Aida Ghebre", "tig2", [74, 78, 78, 85, 85, 73, 82, 81, 87, 89, 90], 20, 10, "Listening"],
  ["Biniam Okbay", "tig2", [80, 73, 75, 81, 79, 73, 88, 84, 83, 81, 81], 21, 10, "Listening"],
  ["Danait Habte", "tig2", [79, 91, 88, 90, 87, 100, 93, 97, 89, 96, 97], 22, 10, "Reading"],
  ["Fnan Russom", "tig2", [80, 77, 75, 76, 73, 72, 70, 78, 82, 86, 76], 21, 11, "Reading"],
  ["Isaias Tewolde", "tig2", [70, 69, 68, 70, 61, 62, 70, 62, 65, 68, 63], 20, 6, "Speaking"],
  ["Milena Yemane", "tig2", [74, 68, 78, 68, 72, 80, 73, 73, 76, 77, 79], 19, 10, "Reading"],
  ["Noah Asmelash", "tig2", [75, 74, 65, 70, 67, 78, 80, 69, 79, 74, 75], 22, 9, "Reading"],
  ["Rim Goitom", "tig2", [74, 72, 62, 62, 73, 67, 71, 63, 61, 62, 61], 20, 6, "Writing"],
  ["Simon Kiflom", "tig2", [79, 78, 75, 80, 78, 90, 78, 85, 87, 82, 76], 22, 8, "Writing"],
  ["Winta Solomon", "tig2", [72, 73, 69, 69, 68, 73, 77, 75, 76, 77, 76], 21, 11, "Reading"],
  ["Aanya Mehta", "hin1", [66, 73, 77, 75, 77, 75, 75, 72, 76, 73, 78], 20, 9, "Speaking"],
  ["Aarav Joshi", "hin1", [70, 72, 76, 69, 76, 78, 86, 76, 75, 83, 78], 22, 8, "Writing"],
  ["Dev Malhotra", "hin1", [65, 65, 65, 68, 64, 65, 62, 63, 60, 57, 57], 13, 6, "Listening"],
  ["Diya Kapoor", "hin1", [63, 69, 73, 63, 63, 72, 65, 63, 68, 67, 73], 18, 7, "Listening"],
  ["Ishaan Rao", "hin1", [84, 79, 80, 81, 80, 86, 88, 83, 84, 85, 84], 22, 10, "Reading"],
  ["Kavya Nair", "hin1", [61, 61, 62, 59, 61, 60, 58, 56, 57, 50, 51], 14, 7, "Listening"],
  ["Krish Bansal", "hin1", [86, 83, 83, 82, 85, 88, 87, 83, 81, 90, 80], 20, 11, "Writing"],
  ["Meera Pillai", "hin1", [76, 72, 71, 77, 78, 70, 70, 68, 68, 64, 68], 18, 9, "Writing"],
  ["Nikhil Saxena", "hin1", [62, 68, 65, 65, 66, 67, 68, 65, 64, 71, 65], 19, 8, "Reading"],
  ["Pari Chawla", "hin1", [76, 86, 75, 81, 80, 75, 79, 90, 79, 85, 84], 21, 9, "Listening"],
  ["Rohan Desai", "hin1", [84, 80, 75, 76, 80, 81, 89, 87, 83, 87, 84], 19, 9, "Listening"],
  ["Sana Qureshi", "hin1", [84, 82, 86, 78, 77, 77, 90, 85, 83, 80, 82], 20, 9, "Listening"],
  ["Tara Bhatt", "hin1", [75, 75, 75, 70, 75, 81, 79, 77, 83, 90, 83], 22, 8, "Reading"],
  ["Vihaan Sethi", "hin1", [69, 70, 76, 73, 74, 75, 81, 70, 78, 77, 77], 19, 8, "Speaking"],
  ["Aditi Kulkarni", "hin2", [68, 81, 83, 82, 85, 88, 85, 85, 88, 76, 88], 22, 9, "Writing"],
  ["Arjun Verma", "hin2", [65, 72, 69, 66, 75, 72, 65, 73, 71, 73, 65], 20, 9, "Reading"],
  ["Esha Trivedi", "hin2", [84, 82, 85, 86, 85, 87, 86, 84, 90, 91, 88], 21, 10, "Reading"],
  ["Kabir Anand", "hin2", [77, 74, 78, 84, 84, 86, 84, 83, 81, 86, 83], 19, 9, "Writing"],
  ["Leela Menon", "hin2", [71, 65, 63, 62, 63, 61, 64, 69, 62, 61, 62], 17, 6, "Writing"],
  ["Manav Khanna", "hin2", [72, 75, 75, 72, 70, 77, 75, 77, 80, 81, 77], 21, 10, "Listening"],
  ["Navya Reddy", "hin2", [72, 71, 71, 68, 71, 71, 70, 68, 65, 56, 51], 15, 4, "Writing"],
  ["Priya Dutta", "hin2", [71, 68, 63, 62, 76, 65, 72, 75, 72, 72, 68], 22, 9, "Reading"],
  ["Rishi Chopra", "hin2", [82, 83, 77, 89, 85, 81, 96, 90, 92, 91, 87], 21, 9, "Speaking"],
  ["Uma Iyer", "hin2", [71, 81, 75, 79, 78, 77, 79, 86, 82, 80, 78], 21, 10, "Writing"],
  ["Zara Sheikh", "hin2", [67, 67, 70, 68, 64, 64, 64, 62, 61, 67, 69], 18, 8, "Writing"],
];

export type Status = "Behind" | "Watch" | "On track";
export const STATUSES: Status[] = ["Behind", "Watch", "On track"];
export type Pupil = {
  id: string;
  name: string;
  classId: string;
  className: string;
  quizzes: number[];
  attended: number;
  homework: number;
  weakest: Skill;
  /** the average of the last three quizzes, in percent */
  average: number;
  status: Status;
};

const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

/** the average of the three quizzes up to and including `week` */
export const averageAt = (quizzes: number[], week: number) => Math.round(mean(quizzes.slice(Math.max(0, week - 3), week)));
export const statusOf = (average: number): Status => (average < BEHIND_UNDER ? "Behind" : average < WATCH_UNDER ? "Watch" : "On track");
export const classOf = (id: string) => CLASSES.find((c) => c.id === id) ?? CLASSES[0];

/** lowest average first, the order every list of pupils keeps */
export const PUPILS: Pupil[] = ROWS.map(([name, classId, quizzes, attended, homework, weakest]) => {
  const average = averageAt(quizzes, WEEK);
  return { id: name.toLowerCase().replace(/\s+/g, "-"), name, classId, className: classOf(classId).name, quizzes, attended, homework, weakest, average, status: statusOf(average) };
}).sort((a, b) => a.average - b.average || a.name.localeCompare(b.name));

export const countOf = (status: Status, pupils: Pupil[] = PUPILS) => pupils.filter((p) => p.status === status).length;

/** the last eight weeks, for the charts that look back */
export const RECENT_WEEKS = [4, 5, 6, 7, 8, 9, 10, 11];
export const behindIn = (week: number, pupils: Pupil[] = PUPILS) => pupils.filter((p) => averageAt(p.quizzes, week) < BEHIND_UNDER).length;

/** the class's average quiz, week by week */
export const classWeekly = (classId: string) => {
  const pupils = PUPILS.filter((p) => p.classId === classId);
  return Array.from({ length: WEEK }, (_, i) => Math.round(mean(pupils.map((p) => p.quizzes[i]))));
};

export type ClassSummary = SchoolClass & { pupils: Pupil[]; average: number; attendance: number; behind: number };
export const CLASS_SUMMARIES: ClassSummary[] = CLASSES.map((c) => {
  const pupils = PUPILS.filter((p) => p.classId === c.id);
  return {
    ...c,
    pupils,
    average: Math.round(mean(pupils.map((p) => p.average))),
    attendance: Math.round((pupils.reduce((sum, p) => sum + p.attended, 0) / (pupils.length * LESSONS_HELD)) * 100),
    behind: countOf("Behind", pupils),
  };
});
export const summaryOf = (classId: string) => CLASS_SUMMARIES.find((c) => c.id === classId) ?? CLASS_SUMMARIES[0];

/** the week from which a pupil has been under the line without a break, or null */
export const behindSince = (pupil: Pupil): number | null => {
  if (pupil.status !== "Behind") return null;
  let week = WEEK;
  while (week > 3 && averageAt(pupil.quizzes, week - 1) < BEHIND_UNDER) week -= 1;
  return week;
};

/** an extra lesson booked for one pupil */
export type CatchUp = { slot: string; skill: Skill };
export type CatchUps = Record<string, CatchUp>;

/* the whole school, week by week, for a class to be held against */
export const SCHOOL_WEEKLY = Array.from({ length: WEEK }, (_, i) => Math.round(PUPILS.reduce((n, p) => n + p.quizzes[i], 0) / PUPILS.length));
/** how many pupils a teacher marks lowest in each skill */
export const weakIn = (pupils: Pupil[] = PUPILS) => SKILLS.map((name) => ({ label: name, value: pupils.filter((p) => p.weakest === name).length })).sort((a, b) => b.value - a.value);
/* pupils by their average, in steps of ten */
export const BANDS = [40, 50, 60, 70, 80, 90].map((from) => ({ from, label: `${from}s`, count: PUPILS.filter((p) => p.average >= from && p.average < from + 10).length }));
/* the week's lessons, from four in the afternoon */
const HOUR: Record<string, number> = { amh1: 16, amh2: 17, amh3: 18, tig1: 17.5, tig2: 16, hin1: 18, hin2: 17.5 };
export const TIMETABLE = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => ({ day, lessons: CLASSES.filter((c) => c.days.includes(day)).map((c) => ({ id: `${c.id}-${day}`, classId: c.id, name: c.name, teacher: c.teacher, start: HOUR[c.id], end: HOUR[c.id] + 1.5 })) }));
