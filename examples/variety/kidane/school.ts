/* Sample data for Kidane Language School: one class in each of the four rooms,
   Mondays and Wednesdays, eight lessons so far, two tests. Every figure on
   both pages is counted from the pupils below, so the numbers always agree. */
export const LESSONS = ["5", "7", "12", "14", "19", "21", "26", "28"];

export type Pupil = { id: string; name: string; course: string; absent: number[]; test: number; before: number };
export type Course = { key: string; name: string; room: string; starts: string };

export const COURSES: Course[] = [
  { key: "english", name: "English A2", room: "Room 1", starts: "6 pm" },
  { key: "german", name: "German A1", room: "Room 2", starts: "6:30 pm" },
  { key: "french", name: "French B1", room: "Room 3", starts: "6 pm" },
  { key: "amharic", name: "Amharic A1", room: "Room 4", starts: "7 pm" },
];

/* name, the lessons missed (1 to 8), the last test, the test before it */
type Row = [string, number[], number, number];
const ROLL: Record<string, Row[]> = {
  english: [
    ["Lina Osman", [], 88, 84], ["Tomás Rivera", [3], 74, 70], ["Hiwot Alem", [], 91, 86], ["Pavel Novak", [7], 68, 66],
    ["Mei Tanaka", [], 95, 93], ["Yusuf Demir", [2, 7], 71, 64], ["Rahel Tekle", [], 82, 79], ["Ana Duarte", [5], 77, 71],
    ["Bilal Haddad", [3, 6, 7], 55, 62], ["Ivana Kovac", [], 84, 80], ["Samuel Okoro", [7], 79, 72], ["Nura Said", [1, 4, 7], 66, 68],
    ["Luca Moretti", [], 73, 69], ["Feven Araya", [6], 52, 58],
  ],
  german: [
    ["Marta Gebre", [4, 5, 6, 7, 8], 38, 55], ["Omar Farah", [], 81, 78], ["Sofia Lind", [2], 76, 77], ["Daniel Mekonnen", [3, 6, 7, 8], 49, 63],
    ["Priya Nair", [], 89, 88], ["Kofi Mensah", [5, 7, 8], 54, 60], ["Elsa Bergman", [], 72, 74], ["Hassan Karimi", [7], 47, 59],
    ["Ruta Haile", [1], 70, 71], ["Jonas Petit", [2, 6, 7], 58, 66], ["Amara Diallo", [], 83, 82], ["Noah Fischer", [7], 65, 67],
  ],
  french: [
    ["Selam Yohannes", [], 86, 80], ["Peter Lang", [4], 78, 73], ["Aisha Rahman", [], 92, 90], ["Carlos Vega", [7], 71, 68],
    ["Winta Kahsay", [], 80, 77], ["Emma Doyle", [2], 75, 70], ["Tariq Aziz", [1, 5, 7], 61, 64], ["Julia Weiss", [], 88, 83],
    ["Bereket Amare", [6], 69, 65], ["Zoe Laurent", [], 90, 86],
  ],
  amharic: [
    ["Grace Miller", [], 79, 72], ["Henok Solomon", [2], 85, 81], ["Clara Jensen", [3, 5, 7], 57, 61], ["David Cohen", [], 74, 70],
    ["Miriam Tesfaye", [], 93, 89], ["Leo Hart", [6, 7], 63, 60], ["Salma Idris", [4], 77, 74], ["Adam Kowalski", [1, 7, 8], 62, 65],
    ["Nadia Popov", [], 81, 76], ["Yonatan Berhe", [], 88, 84], ["Irene Costa", [5], 56, 57],
  ],
};

export const PUPILS: Pupil[] = COURSES.flatMap((c) =>
  ROLL[c.key].map(([name, absent, test, before]) => ({ id: name.toLowerCase().replace(/\W+/g, "-"), name, course: c.key, absent, test, before })),
);

/* behind: three lessons missed, or under 60 in the last test */
export const isBehind = (p: Pupil) => p.absent.length >= 3 || p.test < 60;
const gap = (p: Pupil) => p.absent.length * 10 + Math.max(0, 60 - p.test);
export const BEHIND = PUPILS.filter(isBehind).sort((a, b) => gap(b) - gap(a));

export const courseOf = (key: string) => COURSES.find((c) => c.key === key) ?? COURSES[0];
const mean = (values: number[]) => Math.round(values.reduce((n, v) => n + v, 0) / values.length);

export const CLASSES = COURSES.map((course) => {
  const pupils = PUPILS.filter((p) => p.course === course.key);
  const onTrack = pupils.filter((p) => !isBehind(p)).length;
  const test = mean(pupils.map((p) => p.test));
  return { ...course, size: pupils.length, onTrack, test, change: test - mean(pupils.map((p) => p.before)) };
});

/* the class to look at first: the smallest share on track */
export const LEAD = [...CLASSES].sort((a, b) => a.onTrack / a.size - b.onTrack / b.size)[0];
export const CAME = LESSONS.map((_, i) => PUPILS.filter((p) => !p.absent.includes(i + 1)).length);
