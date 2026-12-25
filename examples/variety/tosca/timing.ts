import type { BadgeTone } from "@/formic/components/primitives";
import { isOpen, minutesOver, minutesTaken, type Order } from "./data";

/** how an order stands against the promise, as a badge: late, nearly due, or on time */
export function timing(o: Order): { label: string; tone: BadgeTone } {
  if (!isOpen(o)) return { label: `${minutesTaken(o)} min`, tone: "neutral" };
  const over = minutesOver(o);
  if (over > 0) return { label: `${over} min late`, tone: "red" };
  return { label: over === 0 ? "Due now" : `${-over} min left`, tone: over >= -5 ? "orange" : "neutral" };
}
