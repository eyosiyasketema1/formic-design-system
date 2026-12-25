"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { createRoot } from "react-dom/client";
import Button from "../../../components/Button";
import { BarChart, LineChart } from "../../../components/charts";
import TodayDrawer from "../../../components/Drawer";
import Markdown from "../../../components/Markdown";
import TodayModal from "../../../components/Modal";
import Panel from "../../../components/Panel";
import { Badge, Chip, Icon, Switch, type IconName } from "../../../components/primitives";
import { MetricRow, StatCard } from "../../../components/StatCard";
import Tabs from "../../../components/Tabs";
import DraftDrawer from "../Drawer";
import DraftModal from "../Modal";
import { useMorph } from "../motion";
import { RULES } from "./rules";
/* ─────────────────────────────────────────────────────────
 * MOTION EXAMPLES — the draft rules on Formic's real
 * components, with a switch back to how each one moves today.
 * ───────────────────────────────────────────────────────── */

type Mode = "draft" | "today";
const step = (i: number) => ({ "--i": i }) as CSSProperties;
const depth = (d: number) => ({ "--depth": d }) as CSSProperties;

/* ── UI interaction ────────────────────────────────────── */
function SwapButton({ mode, idle, done, icon }: { mode: Mode; idle: string; done: string; icon: IconName }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setOn(false), 1600);
    return () => clearTimeout(t);
  }, [on]);
  return (
    <Button variant="secondary" className="w-32" onClick={() => setOn(true)}>
      <span aria-live="polite">
        <span key={String(on)} className={`inline-flex items-center gap-2 ${mode === "draft" ? "motion-swap" : ""}`}>
          <Icon name={on ? "check" : icon} size={16} />
          {on ? done : idle}
        </span>
      </span>
    </Button>
  );
}

function Ui({ mode }: { mode: Mode }) {
  const [open, setOpen] = useState(false);
  const Modal = mode === "draft" ? DraftModal : TodayModal;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Panel title="A dialog that also leaves" caption="Open it, then close it. Today it vanishes.">
        <div><Button onClick={() => setOpen(true)}>Send proposal</Button></div>
      </Panel>
      <Panel title="A small morph" caption="The button changes state in place.">
        <div className="flex flex-wrap gap-3">
          <SwapButton mode={mode} idle="Save" done="Saved" icon="download" />
          <SwapButton mode={mode} idle="Copy link" done="Copied" icon="link" />
        </div>
      </Panel>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Send to Selam Coffee?"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button variant="accent" onClick={() => setOpen(false)}>Send</Button></>}
      >
        The proposal covers the brand and the new site, ETB 240,000 over eight weeks.
      </Modal>
    </div>
  );
}

/* ── Dashboard ─────────────────────────────────────────── */
type Metric = { key: string; label: string; display: string; delta: string; down?: boolean; trend: number[]; rows: [string, string][] };
const METRICS: Metric[] = [
  { key: "invoiced", label: "Invoiced", display: "ETB 724K", delta: "12.4%", trend: [38, 42, 40, 51, 49, 58, 63, 72], rows: [["Northwind Bank", "ETB 310K"], ["Selam Coffee", "ETB 240K"], ["Abay Logistics", "ETB 174K"]] },
  { key: "proposals", label: "Open proposals", display: "14", delta: "3", trend: [8, 9, 9, 11, 10, 12, 13, 14], rows: [["Waiting on the client", "8"], ["In review", "4"], ["Draft", "2"]] },
  { key: "hours", label: "Hours booked", display: "312", delta: "4.1%", down: true, trend: [330, 341, 336, 328, 331, 322, 318, 312], rows: [["Brand", "126"], ["Web", "118"], ["Research", "68"]] },
  { key: "visits", label: "Site visits", display: "48.2K", delta: "8.0%", trend: [31, 33, 36, 35, 39, 42, 45, 48], rows: [["selamcoffee.com", "21.6K"], ["northwindbank.et", "17.9K"], ["Studio site", "8.7K"]] },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
const BY_MONTH = [38, 42, 40, 51, 49, 58, 63, 72];
const WEEKS = ["Week 1", "Week 2", "Week 3", "Week 4"];
const weeksOf = (i: number) => [0.18, 0.31, 0.22, 0.29].map((share, w) => Math.round(BY_MONTH[i] * (share + ((i + w) % 3) * 0.01)));

function Metrics({ mode, below }: { mode: Mode; below: RefObject<HTMLDivElement | null> }) {
  const arrived = useRef(false);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const detail = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLButtonElement>());
  const morph = useMorph();
  const metric = METRICS.find((m) => m.key === openKey);
  const go = async (from: HTMLElement | null, to: () => HTMLElement | null, key: string | null) => {
    if (mode === "draft") await morph({ from, to, update: () => setOpenKey(key), follow: below.current });
    else setOpenKey(key);
  };
  const open = async (key: string) => {
    arrived.current = true; /* cards arrive once, not each time the detail closes */
    await go(cards.current.get(key) ?? null, () => detail.current, key);
    requestAnimationFrame(() => detail.current?.querySelector("button")?.focus({ preventScroll: true }));
  };
  const close = async () => {
    const key = openKey;
    if (!key) return;
    await go(detail.current, () => cards.current.get(key) ?? null, null);
    requestAnimationFrame(() => cards.current.get(key)?.focus({ preventScroll: true }));
  };
  return (
    <div className="grid">
      {metric ? (
        <div ref={detail} onKeyDown={(e) => { if (e.key === "Escape") void close(); }}>
          <Panel
            padding="lg"
            title={metric.label}
            caption={`${metric.display} so far this year`}
            actions={<Button size="sm" variant="secondary" icon="minimize" onClick={() => void close()}>Close</Button>}
          >
            <div className="grid gap-6 md:grid-cols-2">
              <LineChart labels={MONTHS} series={[{ name: metric.label, values: metric.trend }]} height={170} animate={false} floor={false} />
              <div className="flex flex-col justify-center">
                {metric.rows.map(([label, display]) => <MetricRow key={label} label={label} value={display} />)}
              </div>
            </div>
          </Panel>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {METRICS.map((m, i) => (
            <button
              key={m.key}
              type="button"
              ref={(el) => { if (el) cards.current.set(m.key, el); else cards.current.delete(m.key); }}
              aria-label={`Open ${m.label}`}
              onClick={() => void open(m.key)}
              style={step(i)}
              className={`block h-full min-w-0 rounded-card text-left transition-transform duration-150 active:scale-[0.98] ${mode === "draft" && !arrived.current ? "motion-enter" : ""}`}
            >
              <StatCard className="h-full" label={m.label} display={m.display} delta={m.delta} deltaTone={m.down ? "down" : "up"} trend={m.trend} trendAnimate={false} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ZoomChart({ mode, className, style }: { mode: Mode; className?: string; style?: CSSProperties }) {
  const [month, setMonth] = useState<number | null>(null);
  const seen = useRef(false);
  const plot = useRef<HTMLDivElement>(null);
  const last = useRef({ index: 0, x: 0.5 });
  const morph = useMorph();
  useEffect(() => { seen.current = true; }, []);
  const go = async (next: number | null, x: number) => {
    const update = () => setMonth(next);
    if (mode === "draft") await morph({ from: plot.current, to: () => plot.current, update, kind: next === null ? "zoom-out" : "zoom-in", originX: x });
    else update();
  };
  const zoomIn = async (target: EventTarget) => {
    const bar = (target as HTMLElement).closest("button");
    const box = plot.current?.getBoundingClientRect();
    if (!bar || !box || month !== null) return;
    const index = MONTHS.findIndex((m) => bar.getAttribute("aria-label")?.includes(`, ${m}:`));
    if (index < 0) return;
    const r = bar.getBoundingClientRect();
    last.current = { index, x: (r.left + r.width / 2 - box.left) / box.width };
    await go(index, last.current.x);
    requestAnimationFrame(() => document.getElementById("zoom-back")?.focus({ preventScroll: true }));
  };
  const zoomOut = async () => {
    if (month === null) return;
    await go(null, last.current.x);
    requestAnimationFrame(() => plot.current?.querySelectorAll("button")[last.current.index]?.focus({ preventScroll: true }));
  };
  return (
    <div className={className} style={style} onKeyDown={(e) => { if (e.key === "Escape") void zoomOut(); }}>
      <Panel
        title={month === null ? "Invoiced by month" : `${MONTHS[month]}, by week`}
        caption={month === null ? "ETB thousands. Press a month to zoom in." : "ETB thousands"}
        actions={month === null ? undefined : <Button id="zoom-back" size="sm" variant="secondary" icon="arrow-left" onClick={() => void zoomOut()}>All months</Button>}
      >
        <div ref={plot} onClick={(e) => void zoomIn(e.target)} className="rounded-card">
          {month === null
            ? <BarChart labels={MONTHS} series={[{ name: "Invoiced", values: BY_MONTH }]} height={200} animate={!seen.current} />
            : <BarChart labels={WEEKS} series={[{ name: "Invoiced", values: weeksOf(month) }]} height={200} animate={false} />}
        </div>
      </Panel>
    </div>
  );
}

function Dashboard({ mode }: { mode: Mode }) {
  const [visit, setVisit] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const below = useRef<HTMLDivElement>(null);
  const Drawer = mode === "draft" ? DraftDrawer : TodayDrawer;
  const enter = mode === "draft" ? "motion-enter" : "";
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body text-ink-2">Press a card to open it, or a month to zoom in.</p>
        <Button size="sm" variant="secondary" icon="retry" onClick={() => setVisit((v) => v + 1)}>Replay arrival</Button>
      </div>
      <div key={`${mode}-${visit}`} className="flex flex-col gap-6">
        <Metrics mode={mode} below={below} />
        <div ref={below} className="grid gap-6 md:grid-cols-3">
          <ZoomChart mode={mode} className={`md:col-span-2 ${enter}`} style={step(4)} />
          <div className={enter} style={step(5)}>
            <Panel title="Needs you" caption="Two invoices are past due">
              <div className="flex flex-1 flex-col justify-between gap-4">
                <div>
                  <MetricRow label="Abay Logistics" value="ETB 58K" />
                  <MetricRow label="Selam Coffee" value="ETB 36K" />
                </div>
                <Button variant="secondary" fullWidth onClick={() => setDrawer(true)}>Review invoice</Button>
              </div>
            </Panel>
          </div>
        </div>
      </div>
      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        title="Abay Logistics"
        footer={<><Button variant="secondary" onClick={() => setDrawer(false)}>Later</Button><Button variant="accent" onClick={() => setDrawer(false)}>Send reminder</Button></>}
      >
        <div className="flex flex-col gap-3">
          <div><Badge tone="red">12 days late</Badge></div>
          <p>Phase two of the fleet dashboard, ETB 58,000. The first reminder went out on Monday.</p>
        </div>
      </Drawer>
    </div>
  );
}

/* ── Landing page ──────────────────────────────────────── */
function AppShot() {
  return (
    <div className="flex flex-col gap-4 rounded-card bg-canvas p-4 shadow-card md:p-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {METRICS.map((m, i) => <StatCard key={m.key} className={i > 1 ? "hidden md:flex" : ""} label={m.label} display={m.display} delta={m.delta} deltaTone={m.down ? "down" : "up"} />)}
      </div>
      <Panel title="Invoiced this year"><LineChart labels={MONTHS} series={[{ name: "Invoiced", values: BY_MONTH }]} height={190} animate={false} /></Panel>
    </div>
  );
}

function Section({ effect, title, text, children }: { effect: string; title: string; text: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-10 overflow-clip py-16 md:py-28">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 px-2 text-center">
        <Chip tone="inset" size="sm">{effect}</Chip>
        <h2 className="text-display-lg font-semibold tracking-tight text-balance text-ink">{title}</h2>
        <p className="text-lead text-pretty text-ink-2">{text}</p>
      </div>
      {children}
    </section>
  );
}

function Landing({ mode }: { mode: Mode }) {
  const [visit, setVisit] = useState(0);
  const on = (name: string) => (mode === "draft" ? name : "");
  const lines = ["Every client,", "every invoice,", "one calm screen."];
  return (
    <div className="flex flex-col">
      <section className="flex flex-col items-center gap-6 overflow-clip pt-10 text-center md:pt-20">
        <Chip tone="inset" size="sm">Masking, then dimension</Chip>
        <h2 key={`${mode}-${visit}`} className="text-display-lg leading-tight font-semibold tracking-tight text-ink md:text-display-xl md:leading-tight">
          {lines.map((line, i) => <span key={line} className={mode === "draft" ? "motion-line" : "block"} style={step(i)}><span>{line}</span></span>)}
        </h2>
        <p className="max-w-lg text-lead text-pretty text-ink-2">The studio dashboard for small teams that do the work and send the bill.</p>
        <Button variant="secondary" icon="retry" onClick={() => setVisit((v) => v + 1)}>Replay headline</Button>
        <div className="w-full pt-6 pb-16 text-left"><div className={on("motion-tilt")}><AppShot /></div></div>
      </section>

      <Section effect="Parallax" title="Small signals, in their place" text="The layers drift at different speeds as you scroll. The words stay still.">
        <div className="relative mx-auto h-90 w-full max-w-3xl">
          <div aria-hidden className={`absolute inset-x-6 inset-y-10 rounded-card bg-accent-tint ${on("motion-parallax")}`} style={depth(0.4)} />
          <div className={`absolute top-6 left-0 w-44 md:left-10 md:w-56 ${on("motion-parallax")}`} style={depth(1.6)}><div className="rounded-card bg-canvas"><StatCard label="Paid today" display="ETB 96K" caption="Two clients" /></div></div>
          <div className={`absolute right-0 bottom-4 w-48 md:right-12 md:w-64 ${on("motion-parallax")}`} style={depth(2)}><div className="rounded-card bg-canvas"><StatCard label="Reply time" display="2h 10m" delta="18%" trend={[9, 8, 8, 6, 7, 5, 4, 3]} trendAnimate={false} /></div></div>
        </div>
      </Section>

      <Section effect="Big zoom" title="Then the whole picture" text="One key picture grows to full size as it reaches the middle of the screen.">
        <div className={on("motion-zoom")}><AppShot /></div>
      </Section>
    </div>
  );
}

/* ── the page ──────────────────────────────────────────── */
const PLACES = [
  { key: "ui", label: "UI interaction" },
  { key: "dashboard", label: "Dashboard" },
  { key: "landing", label: "Landing page" },
  { key: "rules", label: "The rules" },
];

function App() {
  const [place, setPlace] = useState("dashboard");
  const [mode, setMode] = useState<Mode>("draft");
  const [less, setLess] = useState(false);
  useEffect(() => {
    if (less) document.documentElement.dataset.motion = "off";
    else delete document.documentElement.dataset.motion;
  }, [less]);
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col px-4 pt-6 pb-24 md:px-8 md:pt-10">
      <h1 className="text-display font-semibold text-ink-title">Formic motion draft</h1>
      <p className="mt-1 text-body text-ink-2">Switch between Draft and Today to feel the difference. Sample data.</p>
      <div className="sticky top-0 z-20 -mx-4 mt-4 flex flex-col gap-2 bg-canvas px-4 pt-2 md:-mx-8 md:px-8">
        <Tabs tabs={PLACES} value={place} onChange={(key) => { setPlace(key); window.scrollTo(0, 0); }} />
        {place !== "rules" && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-2">
            <div><Tabs variant="subtle" tabs={[{ key: "draft", label: "Draft" }, { key: "today", label: "Today" }]} value={mode} onChange={(key) => setMode(key as Mode)} /></div>
            <div className="flex items-center gap-2 text-body text-ink-2"><span id="less">Less motion</span><Switch on={less} onToggle={() => setLess((v) => !v)} label="Less motion" /></div>
          </div>
        )}
      </div>
      <main className="pt-6">
        {place === "ui" && <Ui mode={mode} />}
        {place === "dashboard" && <Dashboard mode={mode} />}
        {place === "landing" && <Landing mode={mode} />}
        {place === "rules" && <div className="max-w-3xl"><Markdown content={RULES} /></div>}
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
