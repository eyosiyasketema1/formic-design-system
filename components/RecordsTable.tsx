"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { GlideMenu, Switch } from "./primitives";
/* ─────────────────────────────────────────────────────────
 * RECORDS TABLE — an AI spreadsheet grid. Columns are
 * *properties*: click a header to open its configuration
 * popover (type, tool, grounding, inputs, prompt, run), add
 * a new AI property from the + header, and watch cells
 * resolve row-by-row while it calculates.
 *
 * Requires styles/records.css alongside the token sheets.
 * ───────────────────────────────────────────────────────── */
type Strength = "strong" | "weak" | "veryweak" | "none";
type SortKey = "name" | "last" | "strength";
type ColumnKey = "company" | "categories" | "last" | "strength" | "links" | "ai";
const DEFAULT_COLUMN_WIDTHS: Record<ColumnKey, number> = {
  company: 300,
  categories: 290,
  last: 190,
  strength: 210,
  links: 200,
  ai: 240,
};
const STRENGTH: Record<Strength, { label: string; color: string; rank: number }> = {
  strong: { label: "Very strong", color: "var(--green)", rank: 3 },
  weak: { label: "Weak", color: "var(--orange)", rank: 2 },
  veryweak: { label: "Very weak", color: "var(--red)", rank: 1 },
  none: { label: "No communication", color: "var(--ink-3)", rank: 0 },
};
// A single mid-lightness base hue per tag. Background, text, and border are
// derived from this via color-mix() against the theme tokens in .records-tag,
// so the chips adapt to light and dark automatically.
type TagColor = { base: string };
const TAG_PALETTE: Record<string, TagColor> = {
  amber: { base: "oklch(0.76 0.13 70)" },
  lime: { base: "oklch(0.77 0.16 122)" },
  yellow: { base: "oklch(0.80 0.15 101)" },
  purple: { base: "oklch(0.62 0.18 293)" },
  orange: { base: "oklch(0.71 0.16 48)" },
  cyan: { base: "oklch(0.72 0.10 221)" },
  red: { base: "oklch(0.64 0.19 27)" },
  magenta: { base: "oklch(0.66 0.21 323)" },
  green: { base: "oklch(0.70 0.13 162)" },
  pink: { base: "oklch(0.67 0.19 3)" },
};
const TAG_COLORS: Record<string, TagColor> = {
  Brand: TAG_PALETTE.purple,
  Web: TAG_PALETTE.cyan,
  Print: TAG_PALETTE.orange,
  Retainer: TAG_PALETTE.amber,
  Project: TAG_PALETTE.lime,
  Local: TAG_PALETTE.green,
  Cafe: TAG_PALETTE.red,
  Retail: TAG_PALETTE.pink,
  Hospitality: TAG_PALETTE.yellow,
  Finance: TAG_PALETTE.amber,
  Fitness: TAG_PALETTE.lime,
  Nonprofit: TAG_PALETTE.magenta,
};
export type RecordRow = {
  id: string;
  name: string;
  tags: string[];
  last: string;
  strength: Strength;
  website?: string;
};
const INITIAL_ROWS: RecordRow[] = [
  { id: "northwind-bank", name: "Northwind Bank — Addis Ababa", tags: ["Finance", "Brand", "Retainer"], last: "9 days ago", strength: "strong", website: "northwind-bank.example.com" },
  { id: "creamery", name: "Creamery — Addis Ababa", tags: ["Cafe", "Web"], last: "3 weeks ago", strength: "strong", website: "creamery.example.com" },
  { id: "selam-coffee", name: "Selam Coffee — Hawassa", tags: ["Cafe", "Print", "Project"], last: "2 months ago", strength: "weak", website: "selam-coffee.example.com" },
  { id: "addis-yoga", name: "Addis Yoga — Addis Ababa", tags: ["Fitness", "Brand"], last: "15 days ago", strength: "weak", website: "addis-yoga.example.com" },
  { id: "habesha-textiles", name: "Habesha Textiles — Bahir Dar", tags: ["Retail", "Web", "Project"], last: "over 1 year ago", strength: "veryweak", website: "habesha-textiles.example.com" },
  { id: "lucy-tours", name: "Lucy Tours — Lalibela", tags: ["Hospitality", "Print"], last: "5 months ago", strength: "veryweak" },
  { id: "blue-nile-press", name: "Blue Nile Press — Bahir Dar", tags: ["Retail", "Brand", "Project"], last: "No contact", strength: "none", website: "blue-nile-press.example.com" },
  { id: "entoto-trail-runs", name: "Entoto Trail Runs — Addis Ababa", tags: ["Fitness", "Web"], last: "3 months ago", strength: "veryweak", website: "entoto-trail-runs.example.com" },
  { id: "meskel-flowers", name: "Meskel Flowers — Addis Ababa", tags: ["Retail", "Print", "Project"], last: "over 1 year ago", strength: "veryweak", website: "meskel-flowers.example.com" },
  { id: "sheba-spa", name: "Sheba Spa — Addis Ababa", tags: ["Hospitality", "Brand"], last: "almost 2 years ago", strength: "veryweak" },
  { id: "bole-dental", name: "Bole Dental — Addis Ababa", tags: ["Local", "Web", "Project"], last: "2 months ago", strength: "weak", website: "bole-dental.example.com" },
  { id: "tana-boats", name: "Tana Boats — Bahir Dar", tags: ["Hospitality", "Print"], last: "about 1 month ago", strength: "weak", website: "tana-boats.example.com" },
  { id: "zion-bakery", name: "Zion Bakery — Addis Ababa", tags: ["Cafe", "Brand", "Project"], last: "2 months ago", strength: "veryweak" },
  { id: "axum-books", name: "Axum Books — Axum", tags: ["Retail", "Web"], last: "8 months ago", strength: "weak", website: "axum-books.example.com" },
  { id: "harar-coffee-roasters", name: "Harar Coffee Roasters — Harar", tags: ["Cafe", "Print", "Project"], last: "about 2 years ago", strength: "none", website: "harar-coffee-roasters.example.com" },
  { id: "piazza-hotel", name: "Piazza Hotel — Addis Ababa", tags: ["Hospitality", "Brand"], last: "about 1 month ago", strength: "veryweak" },
  { id: "sidama-honey", name: "Sidama Honey — Hawassa", tags: ["Retail", "Web", "Project"], last: "15 days ago", strength: "weak", website: "sidama-honey.example.com" },
  { id: "abyssinia-bikes", name: "Abyssinia Bikes — Addis Ababa", tags: ["Retail", "Print"], last: "9 days ago", strength: "strong", website: "abyssinia-bikes.example.com" },
  { id: "kaldi-s-kitchen", name: "Kaldi's Kitchen — Addis Ababa", tags: ["Cafe", "Brand", "Project"], last: "over 2 years ago", strength: "none", website: "kaldi-s-kitchen.example.com" },
  { id: "lalibela-guides", name: "Lalibela Guides — Lalibela", tags: ["Hospitality", "Web"], last: "about 1 month ago", strength: "veryweak", website: "lalibela-guides.example.com" },
  { id: "gondar-gallery", name: "Gondar Gallery — Gondar", tags: ["Nonprofit", "Print", "Project"], last: "No contact", strength: "none" },
  { id: "dire-logistics", name: "Dire Logistics — Dire Dawa", tags: ["Local", "Brand"], last: "almost 2 years ago", strength: "veryweak", website: "dire-logistics.example.com" },
  { id: "bahir-dar-marina", name: "Bahir Dar Marina — Bahir Dar", tags: ["Hospitality", "Web", "Project"], last: "No contact", strength: "none" },
  { id: "arba-minch-lodge", name: "Arba Minch Lodge — Arba Minch", tags: ["Hospitality", "Print"], last: "12 months ago", strength: "veryweak", website: "arba-minch-lodge.example.com" },
  { id: "sodo-solar", name: "Sodo Solar — Sodo", tags: ["Local", "Brand", "Project"], last: "15 days ago", strength: "weak" },
  { id: "mekelle-motors", name: "Mekelle Motors — Mekelle", tags: ["Retail", "Web"], last: "almost 2 years ago", strength: "veryweak", website: "mekelle-motors.example.com" },
  { id: "jimma-tea-house", name: "Jimma Tea House — Jimma", tags: ["Cafe", "Print", "Retainer"], last: "4 days ago", strength: "strong", website: "jimma-tea-house.example.com" },
  { id: "awash-insurance", name: "Awash Insurance — Addis Ababa", tags: ["Finance", "Brand"], last: "18 days ago", strength: "weak", website: "awash-insurance.example.com" },
  { id: "nazret-cinema", name: "Nazret Cinema — Adama", tags: ["Local", "Web", "Retainer"], last: "6 days ago", strength: "strong", website: "nazret-cinema.example.com" },
  { id: "debre-dairy", name: "Debre Dairy — Debre Zeit", tags: ["Retail", "Print"], last: "5 weeks ago", strength: "weak", website: "debre-dairy.example.com" },
  { id: "omo-adventures", name: "Omo Adventures — Jinka", tags: ["Hospitality", "Brand", "Retainer"], last: "2 days ago", strength: "strong", website: "omo-adventures.example.com" },
  { id: "semien-outfitters", name: "Semien Outfitters — Debark", tags: ["Retail", "Web"], last: "11 days ago", strength: "strong", website: "semien-outfitters.example.com" },
  { id: "adama-pharmacy", name: "Adama Pharmacy — Adama", tags: ["Local", "Print", "Project"], last: "about 1 month ago", strength: "weak", website: "adama-pharmacy.example.com" },
  { id: "hawassa-fish-market", name: "Hawassa Fish Market — Hawassa", tags: ["Retail", "Brand"], last: "No contact", strength: "none" },
  { id: "shashemene-studio", name: "Shashemene Studio — Shashemene", tags: ["Local", "Web", "Project"], last: "7 weeks ago", strength: "weak", website: "shashemene-studio.example.com" },
  { id: "ambo-water", name: "Ambo Water — Ambo", tags: ["Retail", "Print"], last: "5 days ago", strength: "strong", website: "ambo-water.example.com" },
  { id: "dessie-textiles", name: "Dessie Textiles — Dessie", tags: ["Retail", "Brand", "Project"], last: "9 months ago", strength: "veryweak", website: "dessie-textiles.example.com" },
  { id: "wolkite-furniture", name: "Wolkite Furniture — Wolkite", tags: ["Retail", "Web"], last: "over 1 year ago", strength: "none" },
  { id: "assosa-gold", name: "Assosa Gold — Assosa", tags: ["Finance", "Print", "Retainer"], last: "8 days ago", strength: "strong", website: "assosa-gold.example.com" },
  { id: "gambela-rice", name: "Gambela Rice — Gambela", tags: ["Retail", "Brand"], last: "24 days ago", strength: "weak", website: "gambela-rice.example.com" },
  { id: "jijiga-camels", name: "Jijiga Camels — Jijiga", tags: ["Hospitality", "Web", "Retainer"], last: "3 days ago", strength: "strong", website: "jijiga-camels.example.com" },
  { id: "bishoftu-resort", name: "Bishoftu Resort — Bishoftu", tags: ["Hospitality", "Print"], last: "10 months ago", strength: "veryweak", website: "bishoftu-resort.example.com" },
  { id: "ziway-wines", name: "Ziway Wines — Ziway", tags: ["Retail", "Brand", "Project"], last: "6 weeks ago", strength: "weak", website: "ziway-wines.example.com" },
  { id: "kombolcha-steel", name: "Kombolcha Steel — Kombolcha", tags: ["Local", "Web"], last: "7 days ago", strength: "strong", website: "kombolcha-steel.example.com" },
  { id: "butajira-bakery", name: "Butajira Bakery — Butajira", tags: ["Cafe", "Print", "Project"], last: "No contact", strength: "none" },
  { id: "nekemte-coffee", name: "Nekemte Coffee — Nekemte", tags: ["Cafe", "Brand"], last: "almost 2 years ago", strength: "none", website: "nekemte-coffee.example.com" },
  { id: "goba-trekking", name: "Goba Trekking — Goba", tags: ["Hospitality", "Web", "Retainer"], last: "4 days ago", strength: "strong", website: "goba-trekking.example.com" },
  { id: "yirga-cafe", name: "Yirga Cafe — Yirgalem", tags: ["Cafe", "Print"], last: "2 months ago", strength: "weak", website: "yirga-cafe.example.com" },
  { id: "merkato-market-hall", name: "Merkato Market Hall — Addis Ababa", tags: ["Retail", "Brand", "Retainer"], last: "10 days ago", strength: "strong", website: "merkato-market-hall.example.com" },
  { id: "sarbet-clinic", name: "Sarbet Clinic — Addis Ababa", tags: ["Local", "Web"], last: "about 1 month ago", strength: "weak", website: "sarbet-clinic.example.com" },
  { id: "kazanchis-coworking", name: "Kazanchis Coworking — Addis Ababa", tags: ["Local", "Print", "Project"], last: "8 months ago", strength: "veryweak", website: "kazanchis-coworking.example.com" },
  { id: "megenagna-music", name: "Megenagna Music — Addis Ababa", tags: ["Nonprofit", "Brand"], last: "6 days ago", strength: "strong", website: "megenagna-music.example.com" },
  { id: "gerji-gym", name: "Gerji Gym — Addis Ababa", tags: ["Fitness", "Web", "Project"], last: "5 weeks ago", strength: "weak", website: "gerji-gym.example.com" },
  { id: "lideta-law", name: "Lideta Law — Addis Ababa", tags: ["Finance", "Print"], last: "No contact", strength: "none" },
  { id: "kirkos-kids", name: "Kirkos Kids — Addis Ababa", tags: ["Nonprofit", "Brand", "Retainer"], last: "3 days ago", strength: "strong", website: "kirkos-kids.example.com" },
  { id: "arada-art-school", name: "Arada Art School — Addis Ababa", tags: ["Nonprofit", "Web"], last: "3 weeks ago", strength: "weak", website: "arada-art-school.example.com" },
  { id: "yeka-bikes", name: "Yeka Bikes — Addis Ababa", tags: ["Retail", "Print", "Project"], last: "11 months ago", strength: "veryweak", website: "yeka-bikes.example.com" },
  { id: "gulele-gardens", name: "Gulele Gardens — Addis Ababa", tags: ["Nonprofit", "Brand"], last: "9 days ago", strength: "strong", website: "gulele-gardens.example.com" },
  { id: "akaki-print-works", name: "Akaki Print Works — Addis Ababa", tags: ["Local", "Web", "Project"], last: "2 months ago", strength: "weak", website: "akaki-print-works.example.com" },
  { id: "nifas-silk-studio", name: "Nifas Silk Studio — Addis Ababa", tags: ["Local", "Print"], last: "No contact", strength: "none" },
];
/* the AI column resolves to fictional competitor pairs */
const AI_LABEL = "Competitors";
const COMPETITOR_POOL = [
  "Ember Studio",
  "Northline Design",
  "Paper & Pixel",
  "Studio Kite",
  "Halftone Co.",
  "Meridian Creative",
  "Fold Collective",
  "Ninefold",
];
const competitorsFor = (index: number) => `${COMPETITOR_POOL[index % 8]}, ${COMPETITOR_POOL[(index + 3) % 8]}`;
/* property-type & tool glyphs are a component-specific set (like brand
 * marks) — they stay local rather than joining the shared Icon set */
function Glyph({ children, size = 14, strokeWidth = 1.8 }: { children: React.ReactNode; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
const TYPE_GLYPHS: Record<string, React.ReactNode> = {
  Text: <path d="M4 6h16M4 12h10M4 18h7" />,
  File: <g><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></g>,
  Collection: <g><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" /></g>,
  "Single select": <g><circle cx="12" cy="12" r="9" /><path d="m8.5 12 2.4 2.4 4.6-4.9" /></g>,
  "Multi select": <g><path d="M11 6h9M11 12h9M11 18h9" /><path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17" /></g>,
  URL: <g><path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1" /><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1" /></g>,
  Reference: <path d="M7 17 17 7M9 7h8v8" />,
  JSON: <g><path d="M8 4c-2 0-2 2-2 3s.5 3-2 3c2.5 0 2 2 2 3s0 3 2 3" /><path d="M16 4c2 0 2 2 2 3s-.5 3 2 3c-2.5 0-2 2-2 3s0 3-2 3" /></g>,
  "File splitter": <g><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></g>,
  Date: <g><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M8 3v4M16 3v4M3 10h18" /></g>,
};
const TOOL_GLYPHS: Record<string, React.ReactNode> = {
  model: <path d="M12 3l1.7 5.1a2 2 0 0 0 1.2 1.2L20 11l-5.1 1.7a2 2 0 0 0-1.2 1.2L12 19l-1.7-5.1a2 2 0 0 0-1.2-1.2L4 11l5.1-1.7a2 2 0 0 0 1.2-1.2z" />,
  web: <g><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a13.5 13.5 0 0 1 3.5 9 13.5 13.5 0 0 1-3.5 9 13.5 13.5 0 0 1-3.5-9A13.5 13.5 0 0 1 12 3z" /></g>,
  user: <g><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" /></g>,
};
/* per-property configuration shown in the popover */
type Prompt = { before: string; chip?: string; after?: string };
type ToolKind = "model" | "web" | "user";
type ColumnMeta = { type: string; tool: string; toolKind: ToolKind; inputs?: string; prompt?: Prompt };
const COLUMN_META: Record<string, ColumnMeta> = {
  Company: { type: "Text", tool: "User input", toolKind: "user" },
  Categories: { type: "Multi select", tool: "Sprinkles 5", toolKind: "model", inputs: "Company", prompt: { before: "Tag each ", chip: "Company", after: " with its sector and the services we provide." } },
  "Last interaction": { type: "Date", tool: "User input", toolKind: "user" },
  "Connection strength": { type: "Single select", tool: "Sprinkles 5", toolKind: "model", inputs: "Last interaction", prompt: { before: "Score the relationship from ", chip: "Last interaction", after: "." } },
  Links: { type: "URL", tool: "Web search", toolKind: "web", inputs: "Company", prompt: { before: "Find the website for ", chip: "Company", after: "." } },
  [AI_LABEL]: { type: "Text", tool: "Web search", toolKind: "web", inputs: "Company", prompt: { before: "Find competitors for ", chip: "Company" } },
};
const NEW_PROPERTY_TYPES = ["Text", "File", "Collection", "Single select", "Multi select", "URL", "Reference", "JSON", "File splitter"];
const MODEL_OPTIONS = ["Sprinkles 5", "Sprinkles 4.2", "Sprinkles Mini"];
const INPUT_OPTIONS = ["Company", "Categories", "Last interaction", "Connection strength", "Links"];
function Checkbox({ checked, mixed = false, onChange, label }: { checked: boolean; mixed?: boolean; onChange: () => void; label: string }) {
  return (
    <label className="records-checkbox" title={label} onClick={(event) => event.stopPropagation()}>
      <input type="checkbox" checked={checked} onChange={onChange} aria-label={label} />
      <span className={`records-checkbox-box ${checked || mixed ? "is-active" : ""}`}>
        {mixed ? <span className="records-checkbox-dash" /> : checked ? <Glyph size={12}><path d="m5 12 4 4L19 6" /></Glyph> : null}
      </span>
    </label>
  );
}
function Tag({ name }: { name: string }) {
  const color = TAG_COLORS[name] ?? { base: "var(--ink-3)" };
  return (
    <span
      className="records-tag"
      style={{ "--tag-base": color.base } as React.CSSProperties}
    >
      {name}
    </span>
  );
}
function TagList({ tags }: { tags: string[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(tags.length);
  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;
    const update = () => {
      const available = container.clientWidth;
      const tagWidths = Array.from(measure.querySelectorAll<HTMLElement>("[data-tag-measure]"), (tag) => tag.offsetWidth);
      const moreWidth = measure.querySelector<HTMLElement>("[data-more-measure]")?.offsetWidth ?? 0;
      let used = 0;
      let count = 0;
      for (let index = 0; index < tagWidths.length; index += 1) {
        const nextUsed = used + (count > 0 ? 4 : 0) + tagWidths[index];
        const hiddenAfter = tags.length - (index + 1);
        const totalWithOverflow = nextUsed + (hiddenAfter > 0 ? 4 + moreWidth : 0);
        if (totalWithOverflow > available) break;
        used = nextUsed;
        count += 1;
      }
      setVisibleCount(count);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [tags]);
  const hiddenCount = tags.length - visibleCount;
  return (
    <div ref={containerRef} className="records-tags" title={tags.join(", ")} aria-label={`Categories: ${tags.join(", ")}`}>
      <div ref={measureRef} className="records-tags-measure" aria-hidden>
        {tags.map((tag) => <span key={tag} data-tag-measure><Tag name={tag} /></span>)}
        <span data-more-measure className="records-more-tag">+{tags.length}</span>
      </div>
      {tags.slice(0, visibleCount).map((tag) => <Tag key={tag} name={tag} />)}
      {hiddenCount > 0 && <span className="records-more-tag">+{hiddenCount}</span>}
    </div>
  );
}
function CalcCell() {
  return (
    <span className="records-calc">
      <span className="records-muted">Calculating…</span>
      <span className="records-pulse" />
    </span>
  );
}
function HeaderCell({ label, icon, sortKey, sort, onSort, onResizeStart, resizing = false, className = "", selected = false, onPick }: { label: string; icon: React.ReactNode; sortKey?: SortKey; sort: { key: SortKey; dir: 1 | -1 }; onSort: (key: SortKey) => void; onResizeStart: (event: React.PointerEvent<HTMLSpanElement>) => void; resizing?: boolean; className?: string; selected?: boolean; onPick?: (event: React.MouseEvent) => void }) {
  return (
    <th data-recpop className={`records-header-cell ${selected ? "is-colsel" : ""} ${className}`}>
      {/* header click opens the property config; the sibling arrow sorts */}
      <button type="button" className="records-header-button" onClick={onPick} style={sortKey ? { paddingRight: 30 } : undefined}>
        <span className="records-header-icon">{icon}</span>
        <span className="truncate">{label}</span>
      </button>
      {sortKey && (
        <button
          type="button"
          aria-label={`Sort by ${label}`}
          onClick={() => onSort(sortKey)}
          className={`records-sort ${sort.key === sortKey ? "is-visible" : ""}`}
          style={{ transform: sort.key === sortKey && sort.dir === -1 ? "rotate(180deg)" : undefined }}
        >
          <Glyph size={12}><path d="M12 5v14M5 12l7 7 7-7" /></Glyph>
        </button>
      )}
      <span
        role="separator"
        aria-orientation="vertical"
        aria-label={`Resize ${label} column`}
        className={`records-resize-handle ${resizing ? "is-resizing" : ""}`}
        onPointerDown={onResizeStart}
      />
    </th>
  );
}
/* config row inside the property popover */
function ConfigRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="relative flex h-8 items-center justify-between">
      <span className="text-body text-ink-2">{label}</span>
      {children}
    </div>
  );
}
function ConfigPicker({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: { label: string; icon: React.ReactNode }[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div
      role="menu"
      aria-label={label}
      className="absolute right-0 top-[30px] z-30 w-[210px] rounded-md bg-surface p-1.5 shadow-overlay"
      style={{ animation: "pop-in 140ms var(--ease-out-quint) both", transformOrigin: "top right" }}
    >
      <div className="px-2 pb-1 pt-0.5 text-caption font-medium text-ink-3">{label}</div>
      <GlideMenu className="flex flex-col gap-px">
        {options.map((option) => (
          <button
            key={option.label}
            data-menu-row
            type="button"
            role="menuitemradio"
            aria-checked={selected === option.label}
            onClick={() => onSelect(option.label)}
            className="relative z-10 flex h-8 w-full items-center gap-1.5 nested-corner [--nest-p:calc(var(--spacing)*1.5)] px-1.5 text-left text-body font-medium text-ink"
          >
            <span className="flex size-4 shrink-0 items-center justify-center text-ink-2">{option.icon}</span>
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            <span className={selected === option.label ? "text-ink" : "invisible"}>
              <Glyph size={14} strokeWidth={2.2}><path d="m5 12 4 4L19 6" /></Glyph>
            </span>
          </button>
        ))}
      </GlideMenu>
    </div>
  );
}
function InputPicker({
  options,
  selected,
  onToggle,
}: {
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div
      role="menu"
      aria-label="Calculation inputs"
      className="absolute right-0 top-[30px] z-30 w-[220px] rounded-md bg-surface p-1.5 shadow-overlay"
      style={{ animation: "pop-in 140ms var(--ease-out-quint) both", transformOrigin: "top right" }}
    >
      <div className="px-2 pb-1 pt-0.5 text-caption font-medium text-ink-3">Use values from</div>
      <GlideMenu className="flex flex-col gap-px">
        {options.map((option) => {
          const checked = selected.includes(option);
          return (
            <button
              key={option}
              data-menu-row
              type="button"
              role="menuitemcheckbox"
              aria-checked={checked}
              onClick={() => onToggle(option)}
              className="relative z-10 flex h-8 w-full items-center gap-1.5 nested-corner [--nest-p:calc(var(--spacing)*1.5)] px-1.5 text-left text-body font-medium text-ink"
            >
              <span className={`flex size-4 shrink-0 items-center justify-center rounded-[5px] border ${checked ? "border-control-on bg-control-on text-canvas" : "border-line-control text-transparent"}`}>
                <Glyph size={11} strokeWidth={2.4}><path d="m5 12 4 4L19 6" /></Glyph>
              </span>
              <span className="min-w-0 flex-1 truncate">{option}</span>
            </button>
          );
        })}
      </GlideMenu>
    </div>
  );
}
export default function RecordsTable({
  fill = false,
  rows: rowsProp = INITIAL_ROWS,
}: {
  /** fill the parent instead of the capped gallery height */
  fill?: boolean;
  /** records to display; defaults to demo content */
  rows?: RecordRow[];
} = {}) {
  const rows = rowsProp;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "name", dir: 1 });
  const [columnWidths, setColumnWidths] = useState(DEFAULT_COLUMN_WIDTHS);
  const [actionColumnWidth, setActionColumnWidth] = useState(100);
  const [columnWidthsLocked, setColumnWidthsLocked] = useState(false);
  const [resizingColumn, setResizingColumn] = useState<ColumnKey | null>(null);
  const initialColumnWidthsRef = useRef<Record<ColumnKey, number> | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  /* property popover, anchored to the clicked header */
  const [prop, setProp] = useState<{ col: string; x: number; y: number } | null>(null);
  const [grounding, setGrounding] = useState(false);
  const [groundingHelpOpen, setGroundingHelpOpen] = useState(false);
  const [configMenu, setConfigMenu] = useState<"type" | "tool" | "inputs" | null>(null);
  const [columnOverrides, setColumnOverrides] = useState<Record<string, Partial<ColumnMeta>>>({});
  const [inputSelections, setInputSelections] = useState<Record<string, string[]>>({});
  const [pinnedColumns, setPinnedColumns] = useState<Set<string>>(new Set());
  const [moreSettingsOpen, setMoreSettingsOpen] = useState(false);
  const [advancedSettings, setAdvancedSettings] = useState({ required: false, allowEmpty: true, confidence: false });
  /* + new-property menu */
  const [addOpen, setAddOpen] = useState<{ x: number; y: number } | null>(null);
  const [tableMenuOpen, setTableMenuOpen] = useState<{ x: number; y: number } | null>(null);
  /* the added AI column and its lifecycle */
  const [aiAdded, setAiAdded] = useState(false);
  const [aiDone, setAiDone] = useState(false);
  const [pendingOpenAi, setPendingOpenAi] = useState(false);
  const aiThRef = useRef<HTMLTableCellElement>(null);
  /* programmatic scrolls (revealing the new column) shouldn't close popovers */
  const ignoreScrollRef = useRef(false);
  /* a running calculation resolves rows one by one */
  const [calc, setCalc] = useState<{ col: string; resolved: number } | null>(null);
  /* Let the table fill its available space once, then capture those rendered
   * widths before paint. From that point on every column is explicit, so a
   * resize changes only the dragged column and the table's total width. */
  useLayoutEffect(() => {
    if (columnWidthsLocked || !tableRef.current) return;
    const headers = Array.from(tableRef.current.querySelectorAll<HTMLTableCellElement>("thead th"));
    if (headers.length < 6) return;
    const measured: Record<ColumnKey, number> = {
      company: headers[0].getBoundingClientRect().width,
      categories: headers[1].getBoundingClientRect().width,
      last: headers[2].getBoundingClientRect().width,
      strength: headers[3].getBoundingClientRect().width,
      links: headers[4].getBoundingClientRect().width,
      ai: DEFAULT_COLUMN_WIDTHS.ai,
    };
    initialColumnWidthsRef.current = measured;
    setColumnWidths(measured);
    setActionColumnWidth(headers[headers.length - 1].getBoundingClientRect().width);
    setColumnWidthsLocked(true);
  }, [columnWidthsLocked]);
  const visibleRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      const value = sort.key === "name"
        ? a.name.localeCompare(b.name)
        : sort.key === "last"
          ? a.last.localeCompare(b.last)
          : STRENGTH[a.strength].rank - STRENGTH[b.strength].rank;
      return value * sort.dir;
    });
  }, [rows, sort]);
  /* stagger: one row resolves every beat */
  useEffect(() => {
    if (!calc) return;
    if (calc.resolved > visibleRows.length) {
      if (calc.col === AI_LABEL) setAiDone(true);
      setCalc(null);
      return;
    }
    const t = setTimeout(() => setCalc((current) => (current ? { ...current, resolved: current.resolved + 1 } : current)), 110);
    return () => clearTimeout(t);
  }, [calc, visibleRows.length]);
  /* after adding the AI column, scroll it into view and open its config
   * anchored to the new header */
  useEffect(() => {
    if (!pendingOpenAi || !aiThRef.current) return;
    const scroller = aiThRef.current.closest(".records-scroll");
    if (scroller) {
      ignoreScrollRef.current = true;
      scroller.scrollLeft = scroller.scrollWidth;
      window.setTimeout(() => { ignoreScrollRef.current = false; }, 150);
    }
    const rect = aiThRef.current.getBoundingClientRect();
    setProp({ col: AI_LABEL, x: Math.min(rect.left, window.innerWidth - 336), y: rect.bottom + 6 });
    setPendingOpenAi(false);
  }, [pendingOpenAi, aiAdded]);
  /* click anywhere else closes popovers */
  useEffect(() => {
    if (!prop && !addOpen && !tableMenuOpen) return;
    const close = (event: PointerEvent) => {
      if (!(event.target as Element).closest("[data-recpop]")) {
        setProp(null);
        setConfigMenu(null);
        setGroundingHelpOpen(false);
        setMoreSettingsOpen(false);
        setAddOpen(null);
        setTableMenuOpen(null);
      }
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [prop, addOpen, tableMenuOpen]);
  const openProp = (col: string) => (event: React.MouseEvent) => {
    const th = (event.currentTarget as Element).closest("th");
    if (!th) return;
    setAddOpen(null);
    setTableMenuOpen(null);
    setConfigMenu(null);
    setGroundingHelpOpen(false);
    setMoreSettingsOpen(false);
    setProp((current) => {
      if (current?.col === col) return null;
      const rect = th.getBoundingClientRect();
      return { col, x: Math.min(rect.left, window.innerWidth - 336), y: rect.bottom + 6 };
    });
  };
  const isCalc = (col: string, index: number) => !!calc && calc.col === col && index >= calc.resolved;
  const allSelected = visibleRows.length > 0 && visibleRows.every((row) => selected.has(row.id));
  const partiallySelected = !allSelected && visibleRows.some((row) => selected.has(row.id));
  const toggleSort = (key: SortKey) => setSort((current) => current.key === key ? { key, dir: (current.dir * -1) as 1 | -1 } : { key, dir: 1 });
  const startColumnResize = (key: ColumnKey, minWidth = 120) => (event: React.PointerEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setProp(null);
    setConfigMenu(null);
    setGroundingHelpOpen(false);
    setMoreSettingsOpen(false);
    setAddOpen(null);
    setTableMenuOpen(null);
    const startX = event.clientX;
    const startWidth = columnWidths[key];
    const previousCursor = document.body.style.cursor;
    const previousSelection = document.body.style.userSelect;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    setResizingColumn(key);
    const move = (moveEvent: PointerEvent) => {
      const width = Math.max(minWidth, startWidth + moveEvent.clientX - startX);
      setColumnWidths((current) => ({ ...current, [key]: width }));
    };
    const finish = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      document.body.style.cursor = previousCursor;
      document.body.style.userSelect = previousSelection;
      setResizingColumn(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };
  const toggleRow = (id: string) => setSelected((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  const toggleAll = () => setSelected((current) => {
    const next = new Set(current);
    if (allSelected) visibleRows.forEach((row) => next.delete(row.id));
    else visibleRows.forEach((row) => next.add(row.id));
    return next;
  });
  const meta = prop ? { ...COLUMN_META[prop.col], ...columnOverrides[prop.col] } : null;
  const selectedInputs = prop && meta
    ? inputSelections[prop.col] ?? (meta.inputs ? [meta.inputs] : [])
    : [];
  const tableWidth = columnWidths.company + columnWidths.categories + columnWidths.last + columnWidths.strength + columnWidths.links + (aiAdded ? columnWidths.ai : 0) + actionColumnWidth;
  return (
    <div className={`records-shell${fill ? " is-fill" : ""}`}>
      <div
        className="records-scroll bg-surface shadow-card"
        tabIndex={0}
        aria-label="Companies table. Scroll horizontally and vertically to view all columns and records."
        onScroll={() => {
          if (ignoreScrollRef.current) {
            ignoreScrollRef.current = false;
            return;
          }
          setProp(null);
          setConfigMenu(null);
          setGroundingHelpOpen(false);
          setMoreSettingsOpen(false);
          setAddOpen(null);
          setTableMenuOpen(null);
        }}
      >
        <table ref={tableRef} className="records-table" style={{ width: columnWidthsLocked ? tableWidth : "100%", minWidth: tableWidth }}>
          <colgroup>
            <col style={{ width: columnWidths.company }} />
            <col style={{ width: columnWidths.categories }} />
            <col style={{ width: columnWidths.last }} />
            <col style={{ width: columnWidths.strength }} />
            <col style={{ width: columnWidths.links }} />
            {aiAdded && <col style={{ width: columnWidths.ai }} />}
            <col style={{ width: 100 }} />
          </colgroup>
          <thead>
            <tr>
              <th data-recpop className={`records-header-cell records-sticky-cell ${prop?.col === "Company" ? "is-colsel" : ""}`}>
                <div className="records-company-header">
                  <Checkbox checked={allSelected} mixed={partiallySelected} onChange={toggleAll} label="Select all companies" />
                  <button type="button" className="records-company-header-button" onClick={(event) => openProp("Company")(event)}>Company</button>
                </div>
                <span role="separator" aria-orientation="vertical" aria-label="Resize Company column" className={`records-resize-handle ${resizingColumn === "company" ? "is-resizing" : ""}`} onPointerDown={startColumnResize("company", 180)} />
              </th>
              <HeaderCell label="Categories" selected={prop?.col === "Categories"} onPick={openProp("Categories")} sort={sort} onSort={toggleSort} onResizeStart={startColumnResize("categories")} resizing={resizingColumn === "categories"} icon={<Glyph size={15}>{TYPE_GLYPHS["Multi select"]}</Glyph>} />
              <HeaderCell label="Last interaction" selected={prop?.col === "Last interaction"} onPick={openProp("Last interaction")} sortKey="last" sort={sort} onSort={toggleSort} onResizeStart={startColumnResize("last")} resizing={resizingColumn === "last"} icon={<Glyph size={15}>{TYPE_GLYPHS.Date}</Glyph>} />
              <HeaderCell label="Connection strength" selected={prop?.col === "Connection strength"} onPick={openProp("Connection strength")} sortKey="strength" sort={sort} onSort={toggleSort} onResizeStart={startColumnResize("strength")} resizing={resizingColumn === "strength"} icon={<Glyph size={15}>{TYPE_GLYPHS["Single select"]}</Glyph>} />
              <HeaderCell label="Links" selected={prop?.col === "Links"} onPick={openProp("Links")} sort={sort} onSort={toggleSort} onResizeStart={startColumnResize("links")} resizing={resizingColumn === "links"} icon={<Glyph size={15}>{TYPE_GLYPHS.URL}</Glyph>} />
              {aiAdded && (
                <th data-recpop ref={aiThRef} className={`records-header-cell ${prop?.col === AI_LABEL ? "is-colsel" : ""}`}>
                  <button type="button" className="records-header-button" onClick={openProp(AI_LABEL)}>
                    <span className="records-header-icon"><Glyph size={15}>{TYPE_GLYPHS.Text}</Glyph></span>
                    <span className="truncate">{AI_LABEL}</span>
                  </button>
                  <span role="separator" aria-orientation="vertical" aria-label={`Resize ${AI_LABEL} column`} className={`records-resize-handle ${resizingColumn === "ai" ? "is-resizing" : ""}`} onPointerDown={startColumnResize("ai")} />
                </th>
              )}
              <th className="records-header-cell">
                <div className="flex h-[35px] items-center gap-1 px-2">
                  <button
                    type="button"
                    aria-label="New property"
                    data-recpop
                    onClick={(event) => {
                      setProp(null);
                      setTableMenuOpen(null);
                      const rect = (event.currentTarget as Element).getBoundingClientRect();
                      setAddOpen((current) => (current ? null : { x: Math.min(rect.left, window.innerWidth - 276), y: rect.bottom + 6 }));
                    }}
                    className="flex size-7 items-center justify-center rounded-chip text-ink-2 transition-colors duration-150 hover:bg-hover hover:text-ink"
                  >
                    <Glyph size={15} strokeWidth={2}><path d="M12 5v14M5 12h14" /></Glyph>
                  </button>
                  <button
                    type="button"
                    aria-label="Table options"
                    aria-expanded={!!tableMenuOpen}
                    data-recpop
                    onClick={(event) => {
                      setProp(null);
                      setAddOpen(null);
                      const rect = event.currentTarget.getBoundingClientRect();
                      setTableMenuOpen((current) => current ? null : {
                        x: Math.max(8, Math.min(rect.right - 220, window.innerWidth - 228)),
                        y: rect.bottom + 6,
                      });
                    }}
                    className="flex size-7 items-center justify-center rounded-chip text-ink-3 transition-colors duration-150 hover:bg-hover hover:text-ink"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></svg>
                  </button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, index) => {
              const selectedRow = selected.has(row.id);
              const strength = STRENGTH[row.strength];
              return <tr key={row.id} className={`records-row ${selectedRow ? "is-selected" : ""}`}>
                <td className={`records-cell records-sticky-cell records-company-cell ${prop?.col === "Company" ? "is-colsel" : ""}`}><span className="records-rownum">{index + 1}</span><Checkbox checked={selectedRow} onChange={() => toggleRow(row.id)} label={`Select ${row.name}`} /><span className="records-company-mark">{row.name.slice(0, 1).toUpperCase()}</span><a href={row.website ? `https://${row.website}` : "#"} onClick={(event) => !row.website && event.preventDefault()} title={row.name} className={`records-company-name ${row.website ? "has-link" : ""}`}>{row.name}</a></td>
                <td className={`records-cell ${prop?.col === "Categories" ? "is-colsel" : ""}`}>{isCalc("Categories", index) ? <CalcCell /> : <TagList tags={row.tags} />}</td>
                <td className={`records-cell ${row.last === "No contact" ? "records-muted" : ""} ${prop?.col === "Last interaction" ? "is-colsel" : ""}`}>{isCalc("Last interaction", index) ? <CalcCell /> : row.last}</td>
                <td className={`records-cell ${prop?.col === "Connection strength" ? "is-colsel" : ""}`}>{isCalc("Connection strength", index) ? <CalcCell /> : <span className="records-strength"><span className="records-strength-dot" style={{ background: strength.color }} />{strength.label}</span>}</td>
                <td className={`records-cell ${prop?.col === "Links" ? "is-colsel" : ""}`}>{isCalc("Links", index) ? <CalcCell /> : row.website ? <a className="records-link" href={`https://${row.website}`} title={row.website} target="_blank" rel="noreferrer"><span className="records-link-label">{row.website}</span><Glyph size={12}><path d="M14 5h5v5M19 5l-8 8" /></Glyph></a> : <span className="records-muted">—</span>}</td>
                {aiAdded && (
                  <td className={`records-cell ${prop?.col === AI_LABEL ? "is-colsel" : ""}`}>
                    {calc?.col === AI_LABEL ? (index < calc.resolved ? competitorsFor(index) : <CalcCell />) : aiDone ? competitorsFor(index) : <span className="records-muted">—</span>}
                  </td>
                )}
                <td className="records-cell" />
              </tr>;
            })}
          </tbody>
          <tfoot>
            <tr className="records-calculation-row">
              <td className="records-cell records-sticky-cell">
                <span className="records-footer-value records-calculation-label"><span className="records-calculation-number">{rows.length}</span> count</span>
              </td>
              <td className="records-cell">
                <button type="button" className="records-add-calculation"><Glyph size={15}><path d="M12 5v14M5 12h14" /></Glyph>Add calculation</button>
              </td>
              <td className="records-cell records-muted"><span className="records-footer-value">—</span></td>
              <td className="records-cell">
                <span className="records-footer-value records-average"><span className="records-strength-dot" style={{ background: "var(--orange)" }} />{Math.round(rows.reduce((sum, row) => sum + STRENGTH[row.strength].rank, 0) / rows.length / 3 * 100)}% average</span>
              </td>
              <td className="records-cell"><span className="records-footer-value records-muted">{rows.filter((row) => row.website).length} links</span></td>
              {aiAdded && <td className="records-cell records-muted"><span className="records-footer-value">{aiDone ? `${rows.length} filled` : "—"}</span></td>}
              <td className="records-cell" />
            </tr>
          </tfoot>
        </table>
      </div>
      {/* ── property configuration popover ─────────────────── */}
      {prop && meta && (
        <div
          data-recpop
          className="fixed z-50 w-[320px] rounded-card bg-surface px-3 edge-md pt-3 pb-1.5 shadow-overlay"
          style={{ top: prop.y, left: prop.x, animation: "pop-in 160ms var(--ease-out-quint) both", transformOrigin: "top left" }}
        >
          <div className="pb-2 text-body font-medium text-ink">{prop.col}</div>
          <ConfigRow label="Type">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={configMenu === "type"}
              onClick={() => setConfigMenu((current) => current === "type" ? null : "type")}
              className="flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-body font-medium text-ink transition-colors duration-150 hover:bg-hover"
            >
              <span className="text-ink-2"><Glyph size={14}>{TYPE_GLYPHS[meta.type] ?? TYPE_GLYPHS.Text}</Glyph></span>
              {meta.type}
              <span className="text-ink-3"><Glyph size={12} strokeWidth={2.2}><path d="M9 6l6 6-6 6" /></Glyph></span>
            </button>
            {configMenu === "type" && (
              <ConfigPicker
                label="Property type"
                selected={meta.type}
                options={NEW_PROPERTY_TYPES.map((type) => ({ label: type, icon: <Glyph size={15}>{TYPE_GLYPHS[type]}</Glyph> }))}
                onSelect={(type) => {
                  setColumnOverrides((current) => ({ ...current, [prop.col]: { ...current[prop.col], type } }));
                  setConfigMenu(null);
                }}
              />
            )}
          </ConfigRow>
          <ConfigRow label="Tool">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={configMenu === "tool"}
              onClick={() => setConfigMenu((current) => current === "tool" ? null : "tool")}
              className="flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-body font-medium text-ink transition-colors duration-150 hover:bg-hover"
            >
              <span className={meta.toolKind === "model" ? "text-accent" : "text-ink-2"}>
                {meta.toolKind === "model"
                  ? <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>{TOOL_GLYPHS.model}</svg>
                  : <Glyph size={14}>{TOOL_GLYPHS[meta.toolKind]}</Glyph>}
              </span>
              {meta.tool}
              <span className="text-ink-3"><Glyph size={12} strokeWidth={2.2}><path d="M9 6l6 6-6 6" /></Glyph></span>
            </button>
            {configMenu === "tool" && (
              <ConfigPicker
                label="Model"
                selected={meta.tool}
                options={MODEL_OPTIONS.map((model) => ({
                  label: model,
                  icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>{TOOL_GLYPHS.model}</svg>,
                }))}
                onSelect={(tool) => {
                  setColumnOverrides((current) => ({ ...current, [prop.col]: { ...current[prop.col], tool, toolKind: "model" } }));
                  setConfigMenu(null);
                }}
              />
            )}
          </ConfigRow>
          <ConfigRow label="Grounding">
            <span className="flex items-center gap-2">
              <Switch size="sm" label="Grounding" on={grounding} onToggle={() => setGrounding((current) => !current)} />
              <button
                type="button"
                aria-label="About grounding"
                aria-expanded={groundingHelpOpen}
                onClick={() => setGroundingHelpOpen((open) => !open)}
                className="flex size-6 items-center justify-center rounded-sm text-ink-3 transition-colors duration-150 hover:bg-hover hover:text-ink"
              >
                <Glyph size={13}><g><circle cx="12" cy="12" r="9" /><path d="M12 8h.01M11 12h1v4h1" /></g></Glyph>
              </button>
            </span>
            {groundingHelpOpen && (
              <div className="absolute right-0 top-[30px] z-30 w-[230px] rounded-md px-3 py-2.5 text-caption leading-relaxed shadow-overlay" style={{ color: "var(--tooltip-fg)", background: "var(--tooltip-bg)" }} role="status">
                Grounding lets the model verify generated values against connected sources.
              </div>
            )}
          </ConfigRow>
          <ConfigRow label="Inputs">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={configMenu === "inputs"}
              onClick={() => setConfigMenu((current) => current === "inputs" ? null : "inputs")}
              className="flex max-w-[220px] items-center gap-1.5 rounded-sm px-1.5 py-1 text-body text-ink-2 transition-colors duration-150 hover:bg-hover hover:text-ink"
            >
              {selectedInputs.length ? (
                <span className="flex min-w-0 items-center gap-1">
                  {selectedInputs.slice(0, 2).map((input) => (
                    <span key={input} className="max-w-[92px] truncate rounded-[5px] bg-accent-tint px-1.5 py-0.5 text-caption font-medium text-accent">{input}</span>
                  ))}
                  {selectedInputs.length > 2 && <span className="text-caption font-medium text-ink-3">+{selectedInputs.length - 2}</span>}
                </span>
              ) : (
                <span>Select inputs</span>
              )}
              <span className="shrink-0 text-ink-3"><Glyph size={12} strokeWidth={2.2}><path d="M9 6l6 6-6 6" /></Glyph></span>
            </button>
            {configMenu === "inputs" && (
              <InputPicker
                selected={selectedInputs}
                options={INPUT_OPTIONS.filter((input) => input !== prop.col)}
                onToggle={(input) => {
                  setInputSelections((current) => {
                    const existing = current[prop.col] ?? (meta.inputs ? [meta.inputs] : []);
                    const next = existing.includes(input) ? existing.filter((item) => item !== input) : [...existing, input];
                    return { ...current, [prop.col]: next };
                  });
                }}
              />
            )}
          </ConfigRow>
          {/* prompt — @-mention chips inline. Quiet field focus per the
             house rule: the edge turns ink, no accent ring. */}
          <div
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label={`${prop.col} calculation prompt`}
            aria-multiline="true"
            spellCheck
            className="mt-2 min-h-[88px] cursor-text rounded-md field-fill border border-transparent bg-surface p-3 text-body leading-relaxed outline-none transition-colors duration-150 focus:border-ink"
          >
            {meta.prompt ? (
              <span className="text-ink">
                {meta.prompt.before}
                {meta.prompt.chip && <span contentEditable={false} className="rounded-[5px] bg-accent-tint px-1.5 py-0.5 text-caption font-medium text-accent">{meta.prompt.chip}</span>}
                {meta.prompt.after}
              </span>
            ) : (
              <span className="text-ink-3">Set a prompt (press @ to mention an input)</span>
            )}
          </div>
          <button
            type="button"
            disabled={!!calc}
            onClick={() => {
              setCalc({ col: prop.col, resolved: 0 });
              setProp(null);
            }}
            className="mt-2.5 flex h-10 w-full items-center justify-center gap-2 rounded-control bg-surface text-body font-medium text-ink shadow-btn transition-[background-color,transform] duration-150 hover:bg-hover active:scale-[0.98] disabled:opacity-60"
          >
            <Glyph size={14} strokeWidth={1.9}><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" /></Glyph>
            Go calculate
          </button>
          <GlideMenu className="mt-3 flex flex-col gap-0.5 border-t border-line pt-2" highlightClassName="-inset-x-1.5 rounded-control bg-hover">
            <button
              data-menu-row
              type="button"
              aria-pressed={pinnedColumns.has(prop.col)}
              onClick={() => setPinnedColumns((current) => {
                const next = new Set(current);
                if (next.has(prop.col)) next.delete(prop.col);
                else next.add(prop.col);
                return next;
              })}
              className="relative z-10 -mx-1.5 flex h-8 items-center gap-2.5 rounded-control px-1.5 text-left text-body leading-none text-ink transition-transform duration-150 active:scale-[0.96]"
            >
              <span className={pinnedColumns.has(prop.col) ? "text-accent" : "text-ink-2"}><Glyph size={15}><path d="M12 17v5M8 3h8l-1 7 3 3H6l3-3-1-7z" /></Glyph></span>
              {pinnedColumns.has(prop.col) ? "Unpin" : "Pin"}
            </button>
            <button
              data-menu-row
              type="button"
              aria-expanded={moreSettingsOpen}
              onClick={() => setMoreSettingsOpen((open) => !open)}
              className="relative z-10 -mx-1.5 flex h-8 items-center gap-2.5 rounded-control px-1.5 text-left text-body leading-none text-ink transition-transform duration-150 active:scale-[0.96]"
            >
              <span className={moreSettingsOpen ? "text-ink" : "text-ink-2"}><Glyph size={15}><g><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" /></g></Glyph></span>
              <span className="flex-1">More settings</span>
              <span className={`text-ink-3 transition-transform duration-150 ${moreSettingsOpen ? "rotate-90" : ""}`}><Glyph size={12} strokeWidth={2.2}><path d="M9 6l6 6-6 6" /></Glyph></span>
            </button>
            {prop.col === AI_LABEL && (
              <button
                data-menu-row
                type="button"
                onClick={() => {
                  setAiAdded(false);
                  setAiDone(false);
                  setProp(null);
                }}
                className="relative z-10 -mx-1.5 flex h-8 items-center gap-2.5 rounded-control px-1.5 text-left text-body leading-none text-ink transition-transform duration-150 active:scale-[0.96]"
              >
                <span className="text-ink-2"><Glyph size={15}><g><path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c7 0 10 7 10 7a16.3 16.3 0 0 1-2.1 3M6.6 6.6A16 16 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.4-1.6M3 3l18 18" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></g></Glyph></span>
                Hide from view
              </button>
            )}
          </GlideMenu>
          {moreSettingsOpen && (
            <div className="mt-2 border-t border-line pt-2" style={{ animation: "fade-up 160ms var(--ease-out-quint) both" }}>
              <div className="pb-1 text-caption font-medium text-ink-3">Behavior</div>
              <ConfigRow label="Required value">
                <Switch size="sm" label="Required value" on={advancedSettings.required} onToggle={() => setAdvancedSettings((current) => ({ ...current, required: !current.required }))} />
              </ConfigRow>
              <ConfigRow label="Allow empty results">
                <Switch size="sm" label="Allow empty results" on={advancedSettings.allowEmpty} onToggle={() => setAdvancedSettings((current) => ({ ...current, allowEmpty: !current.allowEmpty }))} />
              </ConfigRow>
              <ConfigRow label="Show confidence">
                <Switch size="sm" label="Show confidence" on={advancedSettings.confidence} onToggle={() => setAdvancedSettings((current) => ({ ...current, confidence: !current.confidence }))} />
              </ConfigRow>
            </div>
          )}
        </div>
      )}
      {/* ── new property type menu ─────────────────────────── */}
      {addOpen && (
        <div
          data-recpop
          className="fixed z-50 w-[260px] rounded-card bg-surface p-1.5 shadow-overlay"
          style={{ top: addOpen.y, left: addOpen.x, animation: "pop-in 160ms var(--ease-out-quint) both", transformOrigin: "top left" }}
        >
          <div className="px-2 edge-sm pb-1 pt-1 text-caption font-medium text-ink-3">New property</div>
          <GlideMenu className="flex flex-col gap-px">
            {NEW_PROPERTY_TYPES.map((type) => (
              <button
                key={type}
                data-menu-row
                type="button"
                onClick={() => {
                  setAddOpen(null);
                  setAiDone(false);
                  setAiAdded(true);
                  setPendingOpenAi(true);
                }}
                className="relative z-10 flex h-9 w-full items-center gap-2.5 nested-corner [--nest-r:var(--radius-card)] [--nest-p:calc(var(--spacing)*1.5)] px-2 edge-sm text-left text-body text-ink"
              >
                <span className="text-ink-2"><Glyph size={15}>{TYPE_GLYPHS[type]}</Glyph></span>
                {type}
              </button>
            ))}
          </GlideMenu>
        </div>
      )}
      {/* ── table options menu ─────────────────────────────── */}
      {tableMenuOpen && (
        <div
          data-recpop
          className="fixed z-50 w-[220px] rounded-card bg-surface p-1.5 shadow-overlay"
          style={{ top: tableMenuOpen.y, left: tableMenuOpen.x, animation: "pop-in 160ms var(--ease-out-quint) both", transformOrigin: "top right" }}
        >
          <div className="px-2 edge-sm pb-1 pt-1 text-caption font-medium text-ink-3">Table options</div>
          <GlideMenu className="flex flex-col gap-px">
          <button
            data-menu-row
            type="button"
            onClick={() => {
              const position = tableMenuOpen;
              setTableMenuOpen(null);
              setAddOpen({ x: Math.min(position.x, window.innerWidth - 276), y: position.y });
            }}
            className="relative z-10 flex h-9 w-full items-center gap-2.5 nested-corner [--nest-r:var(--radius-card)] [--nest-p:calc(var(--spacing)*1.5)] px-2 edge-sm text-left text-body text-ink"
          >
            <span className="text-ink-2"><Glyph size={15} strokeWidth={2}><path d="M12 5v14M5 12h14" /></Glyph></span>
            Add property
          </button>
          <button
            data-menu-row
            type="button"
            onClick={() => {
              setColumnWidths({ company: 220, categories: 220, last: 155, strength: 180, links: 160, ai: 200 });
              setTableMenuOpen(null);
            }}
            className="relative z-10 flex h-9 w-full items-center gap-2.5 nested-corner [--nest-r:var(--radius-card)] [--nest-p:calc(var(--spacing)*1.5)] px-2 edge-sm text-left text-body text-ink"
          >
            <span className="text-ink-2"><Glyph size={15}><path d="M4 8h16M7 4 3 8l4 4M17 4l4 4-4 4M4 16h16" /></Glyph></span>
            Compact columns
          </button>
          <button
            data-menu-row
            type="button"
            onClick={() => {
              setColumnWidths({ ...(initialColumnWidthsRef.current ?? DEFAULT_COLUMN_WIDTHS) });
              setTableMenuOpen(null);
            }}
            className="relative z-10 flex h-9 w-full items-center gap-2.5 nested-corner [--nest-r:var(--radius-card)] [--nest-p:calc(var(--spacing)*1.5)] px-2 edge-sm text-left text-body text-ink"
          >
            <span className="text-ink-2"><Glyph size={15}><path d="M3 12a9 9 0 1 0 3-6.7M3 4v6h6" /></Glyph></span>
            Reset column widths
          </button>
          <div className="my-1 h-px bg-line" />
          <button
            data-menu-row
            type="button"
            onClick={() => {
              setSelected(new Set());
              setTableMenuOpen(null);
            }}
            className="relative z-10 flex h-9 w-full items-center gap-2.5 nested-corner [--nest-r:var(--radius-card)] [--nest-p:calc(var(--spacing)*1.5)] px-2 edge-sm text-left text-body text-ink"
          >
            <span className="text-ink-2"><Glyph size={15}><path d="M5 5l14 14M19 5 5 19" /></Glyph></span>
            Clear selection
          </button>
          </GlideMenu>
        </div>
      )}
    </div>
  );
}
