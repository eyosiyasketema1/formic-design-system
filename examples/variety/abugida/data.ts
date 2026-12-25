/* A sample term for Abugida Academy. Everything on the pages is counted from
   this one roster, so the list, the charts and the table always agree. */
export const WEEK = 11;
export const TERM_WEEKS = 14;
export const PER_WEEK = 2;
export const HELD = WEEK * PER_WEEK;
export const FAR_BEHIND = 3;
export const WEEKS = Array.from({ length: WEEK }, (_, i) => i + 1);

export type Pupil = {
  id: string;
  name: string;
  course: string;
  /** lessons behind the course plan; below zero is ahead */
  behind: number;
  /** numbers of the lessons missed, 1 to 22 */
  missed: number[];
  /** weekly quiz, out of 100, week 1 to 11 */
  quiz: number[];
  /** homework handed in, out of 11 */
  homework: number;
};

export const COURSES: { name: string; size: number }[] = [
  { name: "Amharic A1", size: 14 },
  { name: "Amharic A2", size: 13 },
  { name: "Amharic B1", size: 11 },
  { name: "Tigrinya A1", size: 12 },
  { name: "Tigrinya A2", size: 10 },
  { name: "Hindi A1", size: 14 },
  { name: "Hindi A2", size: 12 },
];

const NEED_HELP: Pupil[] = [
  { id: "kidus", name: "Kidus Worku", course: "Amharic A1", behind: 7, missed: [12, 16, 17, 18, 19, 20, 21, 22], quiz: [71, 74, 72, 70, 66, 61, 63, 52, 44, 40, 38], homework: 5 },
  { id: "tara", name: "Tara Pillai", course: "Hindi A1", behind: 6, missed: [9, 13, 14, 17, 18, 21, 22], quiz: [68, 70, 65, 66, 60, 58, 49, 53, 46, 48, 42], homework: 4 },
  { id: "noah", name: "Noah Birch", course: "Amharic A1", behind: 5, missed: [14, 18, 19, 20, 21], quiz: [80, 78, 79, 76, 77, 72, 68, 63, 60, 57, 55], homework: 6 },
  { id: "amal", name: "Amal Duale", course: "Tigrinya A1", behind: 4, missed: [3, 4, 11, 15, 19, 20], quiz: [62, 48, 55, 60, 63, 57, 58, 54, 55, 47, 51], homework: 7 },
  { id: "meron", name: "Meron Lakew", course: "Amharic B1", behind: 4, missed: [15, 17, 21, 22], quiz: [84, 82, 85, 80, 81, 83, 76, 70, 68, 66, 61], homework: 6 },
  { id: "ishaan", name: "Ishaan Vora", course: "Hindi A1", behind: 4, missed: [10, 17, 18, 20], quiz: [59, 62, 60, 64, 55, 57, 56, 58, 47, 50, 52], homework: 5 },
  { id: "hanna", name: "Hanna Lund", course: "Amharic A1", behind: 3, missed: [5, 8, 17, 19, 21], quiz: [66, 69, 61, 60, 64, 67, 65, 66, 58, 59, 57], homework: 7 },
  { id: "elias", name: "Elias Grant", course: "Hindi A2", behind: 3, missed: [18, 19, 20], quiz: [77, 75, 79, 78, 80, 76, 77, 74, 69, 62, 64], homework: 8 },
];

/* the other 78: 14 ahead, 38 on plan, 17 one behind, 9 two behind */
const FIRST = ["Abel", "Bethel", "Caleb", "Diya", "Eden", "Farid", "Greta", "Hiwot", "Imran", "Jonas", "Kavya", "Liya", "Mikal", "Nahom", "Olive", "Pavan", "Robel", "Saron", "Theo", "Yared"];
const LAST = ["Asrat", "Bekure", "Chavda", "Demeke", "Eshetu", "Fowler", "Gidey", "Hadgu", "Iyassu", "Joshi", "Kebret", "Lemma", "Mistry", "Nega", "Oduya", "Parekh", "Sibhat"];

let seed = 41;
const roll = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
const clamp = (n: number) => Math.max(20, Math.min(99, n));

function makeOthers(): Pupil[] {
  const levels = [...Array(14).fill(-1), ...Array(38).fill(0), ...Array(17).fill(1), ...Array(9).fill(2)] as number[];
  for (let i = levels.length - 1; i > 0; i--) { const j = roll(i + 1); [levels[i], levels[j]] = [levels[j], levels[i]]; }
  const seats = COURSES.flatMap((c) => Array(c.size - NEED_HELP.filter((p) => p.course === c.name).length).fill(c.name) as string[]);
  return seats.map((course, i) => {
    const behind = levels[i];
    const count = Math.max(0, behind) + (behind < 0 ? 0 : roll(2));
    const missed = new Set<number>();
    while (missed.size < count) missed.add(1 + roll(HELD));
    const base = 80 - Math.max(0, behind) * 7 + (behind < 0 ? 8 : 0) + roll(9) - 4;
    return {
      id: `p${i}`,
      name: `${FIRST[i % FIRST.length]} ${LAST[(i * 5 + Math.floor(i / FIRST.length)) % LAST.length]}`,
      course,
      behind,
      missed: [...missed].sort((a, b) => a - b),
      quiz: WEEKS.map(() => clamp(base + roll(13) - 6)),
      homework: Math.min(WEEK, WEEK - Math.max(0, behind) - roll(2)),
    };
  });
}

export const PUPILS: Pupil[] = [...NEED_HELP, ...makeOthers()].sort((a, b) => b.behind - a.behind || b.missed.length - a.missed.length);

const weekOf = (lesson: number) => Math.ceil(lesson / PER_WEEK);
export const missedIn = (p: Pupil, week: number) => p.missed.filter((l) => weekOf(l) === week).length;
/** the last week the pupil came to at least one lesson */
export const lastWeek = (p: Pupil) => [...WEEKS].reverse().find((w) => missedIn(p, w) < PER_WEEK) ?? 0;
export const lastSeen = (p: Pupil) => (lastWeek(p) === WEEK ? "here this week" : `last here week ${lastWeek(p)}`);
export const standing = (p: Pupil) => (p.behind < 0 ? "Ahead" : p.behind === 0 ? "On plan" : `${p.behind} behind`);

export const farBehind = PUPILS.filter((p) => p.behind >= FAR_BEHIND);
export const nearPlan = PUPILS.filter((p) => p.behind <= 1);

/** pupils by how far behind they are: ahead, none, 1, 2, 3 or more */
export const spread = [-1, 0, 1, 2].map((n) => PUPILS.filter((p) => p.behind === n).length).concat(farBehind.length);

/** lessons missed, one row per course, one column per week */
export const missedByCourse = COURSES.map((c) => WEEKS.map((w) => PUPILS.filter((p) => p.course === c.name).reduce((n, p) => n + missedIn(p, w), 0)));

/** the course's average quiz mark, week by week */
export const courseQuiz = (course: string) => {
  const group = PUPILS.filter((p) => p.course === course);
  return WEEKS.map((_, i) => Math.round(group.reduce((n, p) => n + p.quiz[i], 0) / group.length));
};
