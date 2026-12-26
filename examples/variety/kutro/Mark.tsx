/** a client's letter on a tile, always the same tone for the same client */
const TONES = ["tone-1", "tone-2", "tone-3", "tone-4"];
export default function Mark({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const at = [...name].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length;
  return <span aria-hidden className={`shine flex shrink-0 items-center justify-center rounded-control font-medium ${size === "lg" ? "size-11 text-title" : "size-9 text-lead"} ${TONES[at]}`}>{name.slice(0, 1)}</span>;
}
