/* The four apps the front page can turn into. Each one is a config an
   install could have: the page applies it to itself, so what a visitor sees
   change is the system and nothing else. */
export type LookKey = "studio" | "kitchen" | "solar" | "school";
export type Look = { key: LookKey; name: string; ask: string; accent: string; palette: string; mood: string; pattern: string; font: string };
export const LOOKS: Look[] = [
  { key: "studio", name: "Design studio", ask: "Show me what we earned and who still owes us.", accent: "#a5e12a", palette: "paper", mood: "spark", pattern: "stripes", font: "Urbanist" },
  { key: "kitchen", name: "Restaurant", ask: "Show me which orders are open and which are late.", accent: "#ff7a45", palette: "clay", mood: "frame", pattern: "dots", font: "Rubik" },
  { key: "solar", name: "Solar home", ask: "Show me if we make more power than we use.", accent: "#29b6a8", palette: "twilight", mood: "frame", pattern: "tint", font: "Outfit" },
  { key: "school", name: "School", ask: "Show me who is falling behind.", accent: "#38bdf8", palette: "ocean", mood: "plain", pattern: "dots", font: "Figtree" },
];
export const SITE = "https://formicai.dev";
export const GITHUB = "https://github.com/eyosiyasketema1/formic-design-system";
