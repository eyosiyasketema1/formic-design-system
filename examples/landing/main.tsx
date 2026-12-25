/* Brief
   Reader:   someone who builds apps with an AI tool and is tired of how they look
   Question: will my app look good, and will it look like mine?
   Action:   copy the command, or open the components
   Size:     page (the site's front page)
   Register: statement
*/
import { useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import Button from "../../components/Button";
import ColorPicker from "../../components/ColorPicker";
import InputCopy from "../../components/InputCopy";
import Panel from "../../components/Panel";
import Slider from "../../components/Slider";
import Tabs from "../../components/Tabs";
import TaskRows from "../../components/TaskRows";
import ToastProvider from "../../components/Toast";
import { BrandIcon, FormicMark } from "../../components/brand";
import { MessageBubble } from "../../components/ChatThread";
import { BarChart } from "../../components/charts";
import { Icon, IconButton, Switch, Tooltip } from "../../components/primitives";
import Input from "../../components/Input";
import { setAccent, setRadius } from "../../components/theme";
import Demo from "./demos";
import { GITHUB, LOOKS, SITE, type LookKey } from "./looks";

const COMMAND = "npx formicai init";
const GALLERY = `${SITE}/preview.html#/components`;
const LINKS = [["Components", GALLERY], ["Ready UI", `${SITE}/ready-ui.html`], ["Customize", `${SITE}/customize`], ["Setup", `${SITE}/preview.html#/setup`]] as const;
const WRAP = "mx-auto w-full max-w-360 px-4 sm:px-8";

function useWide() {
  const [wide, setWide] = useState(() => matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)"), on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

const Heading = ({ children, note }: { children: ReactNode; note?: string }) => (
  <div className="mb-8 flex flex-col gap-2">
    <h2 className="text-display-xl leading-tight font-medium tracking-tight text-balance text-ink">{children}</h2>
    {note && <p className="max-w-150 text-title text-ink-2">{note}</p>}
  </div>
);

function Page() {
  const [look, setLook] = useState<LookKey>("studio");
  const [theme, setTheme] = useState<"light" | "dark">(() => (location.hash === "#dark" ? "dark" : "light"));
  const [accent, setOwnAccent] = useState<string | null>(null);
  const [corner, setCorner] = useState<number | null>(null);
  const wide = useWide();
  const now = LOOKS.find((l) => l.key === look)!;
  const flip = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.mood = now.mood;
    root.dataset.pattern = now.pattern;
    if (now.palette === "paper") delete root.dataset.palette; else root.dataset.palette = now.palette;
    root.style.setProperty("--font-sans", `"${now.font}", ui-sans-serif, system-ui, sans-serif`);
    document.body.style.fontFamily = `"${now.font}", ui-sans-serif, system-ui, sans-serif`;
    setAccent(accent ?? now.accent);
    if (corner === null) { delete root.dataset.radius; setRadius(null); }
    else { root.dataset.radius = "custom"; setRadius(Math.round(corner * 0.6), corner, corner >= 20); }
  }, [theme, now, accent, corner]);

  const pick = (key: string) => { setLook(key as LookKey); setOwnAccent(null); setCorner(null); };

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className={`${WRAP} flex h-20 items-center gap-3`}>
        <a href={SITE} className="flex items-center gap-2 text-title font-medium text-ink"><FormicMark size={26} className="text-accent" />Formic</a>
        <nav aria-label="Site" className="ml-6 hidden flex-1 items-center gap-1 md:flex">
          {LINKS.map(([name, href]) => <a key={name} href={href} className="rounded-control px-3 py-2 text-body font-medium text-ink-2 transition-colors duration-150 hover:bg-hover hover:text-ink">{name}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Tooltip label={theme === "dark" ? "Light mode" : "Dark mode"}>
            <IconButton size="md" label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={flip} className="text-ink-2 hover:bg-hover hover:text-ink"><Icon name={theme === "dark" ? "sun" : "moon"} size={18} strokeWidth={1.8} /></IconButton>
          </Tooltip>
          <Button variant="secondary" href={GITHUB} icon={<BrandIcon name="github" />}>GitHub</Button>
        </div>
      </header>

      <main>
        <section className={`${WRAP} grid items-end gap-8 pt-12 pb-12 lg:grid-cols-[7fr_5fr] lg:pt-20`}>
          <h1 className="leading-none font-medium tracking-tight text-balance text-ink" style={{ fontSize: "clamp(2.75rem, 6vw, 5.25rem)" }}>Your AI builds it. Formic gives it a look of its own.</h1>
          <div className="flex max-w-120 flex-col gap-5 lg:ml-auto">
            <p className="text-title text-ink-2">Free React and Tailwind components, with rules that Claude Code, Cursor and Copilot follow.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <InputCopy value={COMMAND} className="sm:max-w-64" />
              <Button variant="accent" href={GALLERY} iconEnd="arrow-right">See components</Button>
            </div>
          </div>
        </section>

        <section aria-label="One system, four apps" className={WRAP}>
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-full overflow-x-auto"><Tabs variant="pill" value={look} onChange={pick} tabs={LOOKS.map((l) => ({ key: l.key, label: l.name }))} /></div>
            <p className="text-lead text-ink-2" aria-live="polite">“{now.ask}”</p>
          </div>
          <div className="lg:h-172"><Demo key={look} look={look} wide={wide} theme={theme} onTheme={flip} /></div>
        </section>

        <section className={`${WRAP} pt-28`}>
          <Heading note="Pick a color and a corner. This whole page follows, and so does your app.">Make it yours</Heading>
          <div className="grid gap-3.5 lg:grid-cols-3">
            <Panel title="Color" padding="lg"><ColorPicker value={accent ?? now.accent} onChange={setOwnAccent} className="max-w-none! shadow-none!" /></Panel>
            <Panel title="Corners" padding="lg" className="corner-apart" bodyClassName="justify-between gap-6">
              <div className="flex flex-1 items-center corner-apart justify-center rounded-md bg-inset p-6">
                <div className="fill-bright flex aspect-square w-full max-w-44 items-end rounded-card p-5"><span className="text-display-xl leading-none font-medium text-ink tabular-nums">{corner ?? 24}</span></div>
              </div>
              <Slider label="Corner size" min={0} max={32} value={corner ?? 24} onChange={setCorner} />
            </Panel>
            <Panel title="Light or dark" padding="lg" bodyClassName="justify-between gap-6">
              <div className="grid flex-1 grid-cols-2 gap-3">
                {(["light", "dark"] as const).map((t) => (
                  <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)} className="flex min-h-40 flex-col items-start justify-between rounded-md p-4 text-body font-medium transition-shadow duration-150" style={{ background: t === "light" ? "#f2f2f2" : "#1c1c1b", color: t === "light" ? "#1a1a1a" : "#f0efec", boxShadow: theme === t ? "0 0 0 2px var(--ink)" : undefined }}>
                    <Icon name={t === "light" ? "sun" : "moon"} size={24} strokeWidth={1.8} />{t === "light" ? "Light" : "Dark"}
                  </button>
                ))}
              </div>
              <p className="text-body text-ink-2">Text stays readable in both, whatever color you pick.</p>
            </Panel>
          </div>
        </section>

        <section className={`${WRAP} pt-28`}>
          <Heading note="75+ components, ready for your AI to put together.">More than dashboards</Heading>
          <div className="grid gap-3.5 lg:grid-cols-12">
            <Panel title="Chat" padding="lg" className="lg:col-span-7" onOpen={() => window.open(GALLERY, "_blank")} bodyClassName="justify-end gap-4">
              <MessageBubble role="user">How did December go?</MessageBubble>
              <MessageBubble role="assistant">You collected 432K, your best month this year. Northwind still owes 289K, and a reminder is ready for you to send.</MessageBubble>
              <div className="primitive-field flex h-12 items-center gap-2 rounded-control border border-transparent bg-surface pr-1.5 pl-4 text-body text-ink-3"><span className="flex-1">Ask about your studio</span><span className="flex size-9 items-center justify-center rounded-full bg-ink text-canvas"><Icon name="arrow-up" size={16} /></span></div>
            </Panel>
            <Panel title="Agents at work" padding="lg" className="lg:col-span-5" onOpen={() => window.open(GALLERY, "_blank")}><TaskRows variant="List" /></Panel>
            <Panel title="Forms" padding="lg" className="lg:col-span-5" onOpen={() => window.open(GALLERY, "_blank")} bodyClassName="gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-body font-medium">Client<Input defaultValue="Northwind Bank" /></label>
                <label className="flex flex-col gap-1.5 text-body font-medium">Amount<Input defaultValue="ETB 289,000" /></label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Reminder />
                <Button variant="primary">Save invoice</Button>
              </div>
            </Panel>
            <Panel title="Charts" padding="lg" className="lg:col-span-7" onOpen={() => window.open(GALLERY, "_blank")}>
              <BarChart fill height={170} shape="capsule" rest="stripes" highlight={3} callout="Best day" labels={["M", "T", "W", "T", "F", "S", "S"]} series={[{ name: "Visits", values: [42, 58, 61, 88, 54, 30, 24] }]} />
            </Panel>
          </div>
        </section>

        <section className={`${WRAP} py-28`}>
          <div className="fill-ink grid items-center gap-8 rounded-card p-8 sm:p-14 lg:grid-cols-2">
            <h2 className="text-display-xl leading-tight font-medium tracking-tight text-balance text-ink">One command. Then ask your AI for a screen.</h2>
            <div className="flex flex-col gap-4 lg:ml-auto lg:w-full lg:max-w-96">
              <InputCopy value={COMMAND} variant="button" />
              <p className="text-body text-ink-2">Free and MIT licensed. Needs Node 20 or newer.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className={`${WRAP} flex flex-wrap items-center gap-x-6 gap-y-3 pb-10 text-body text-ink-2`}>
        <span className="mr-auto flex items-center gap-2"><FormicMark size={20} className="text-accent" />Made by Eyosiyas Ketema in Addis Ababa</span>
        {[...LINKS, ["Privacy", `${SITE}/preview.html#/about?to=privacy`] as const].map(([name, href]) => <a key={name} href={href} className="hover:text-ink">{name}</a>)}
      </footer>
    </div>
  );
}

function Reminder() {
  const [on, setOn] = useState(true);
  return <span className="flex items-center gap-3 text-body"><Switch on={on} onToggle={() => setOn(!on)} label="Remind the client" />Remind the client</span>;
}

createRoot(document.getElementById("root")!).render(<ToastProvider><Page /></ToastProvider>);
