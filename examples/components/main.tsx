/* Every component with its own sample content, grouped, in any look, mood,
   palette and theme: #controls-light-spark-paper. For checking a look against
   the whole system at once, not a page anyone ships. */
import { Component, useEffect, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import * as F from "./all";
import ToastProvider, { useToast } from "../../components/Toast";

class Guard extends Component<{ name: string; children: ReactNode }, { error?: string }> {
  state: { error?: string } = {};
  static getDerivedStateFromError(e: Error) { return { error: e.message }; }
  render() { return this.state.error ? <p className="text-body text-red">{this.props.name} failed: {this.state.error}</p> : this.props.children; }
}
const Item = ({ name, wide, children }: { name: string; wide?: boolean; children: ReactNode }) => (
  <section className={`flex min-w-0 flex-col gap-2 ${wide ? "lg:col-span-2" : ""}`}>
    <h2 className="text-caption text-ink-3">{name}</h2>
    <Guard name={name}>{children}</Guard>
  </section>
);
const GROUPS = ["controls", "menus", "cards", "charts", "tables", "chat", "overlays"] as const;
const LOOKS = ["spark", "wash", "frame", "plain", "classic"];

function Overlays() {
  const toast = useToast();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <Item name="Drawer, Modal, CommandPalette, Toast">
        <div className="flex flex-wrap gap-2">
          <F.Button onClick={() => setOpen("modal")}>Open modal</F.Button>
          <F.Button onClick={() => setOpen("drawer")}>Open drawer</F.Button>
          <F.Button onClick={() => setOpen("palette")}>Open palette</F.Button>
          <F.Button onClick={() => toast({ title: "Invoice sent" })}>Show toast</F.Button>
          <F.DropdownMenu><F.Button variant="outline">Open menu</F.Button></F.DropdownMenu>
        </div>
      </Item>
      <F.Modal open={open === "modal"} onClose={() => setOpen(null)} title="Edit client" footer={<><F.Button variant="ghost" onClick={() => setOpen(null)}>Cancel</F.Button><F.Button variant="accent">Save</F.Button></>}><F.Field label="Name"><F.Input defaultValue="Northwind Bank" /></F.Field></F.Modal>
      <F.Drawer open={open === "drawer"} onClose={() => setOpen(null)} title="Northwind Bank"><F.MetricRow label="Owed" value="ETB 289K" /></F.Drawer>
      <F.CommandPalette open={open === "palette"} onClose={() => setOpen(null)} />
      <Item name="Alert"><div className="flex flex-col gap-2"><F.Alert tone="info" title="Backups run tonight" /><F.Alert tone="success" title="Invoice paid" /><F.Alert tone="warning" title="Card expires soon" /><F.Alert tone="error" title="Payment failed" /></div></Item>
      <Item name="NotificationList"><F.NotificationList /></Item>
      <Item name="EmptyState"><F.EmptyState kind="first" title="No clients yet" /></Item>
      <Item name="LoadingState"><F.LoadingState /></Item>
    </>
  );
}
const VARIANTS = ["accent", "primary", "secondary", "outline", "ghost", "danger", "accent-soft", "danger-soft", "link", "overlay"] as const;
const VIEWS: Record<(typeof GROUPS)[number], () => ReactNode> = {
  controls: () => <>
    <Item name="Button" wide><div className="flex flex-wrap items-center gap-2">{VARIANTS.map((v) => <F.Button key={v} variant={v as never}>{v}</F.Button>)}<F.Button size="lg" variant="accent" icon="plus">Large</F.Button><F.Button size="sm">Small</F.Button><F.Button size="xs">Tiny</F.Button><F.Button disabled>Disabled</F.Button><F.Button variant="accent" loading>Saving</F.Button></div></Item>
    <Item name="Input, Select, Combobox"><F.Card className="flex flex-col gap-3 p-4"><F.Field label="Client" hint="As it appears on the invoice"><F.Input placeholder="Northwind Bank" leadingIcon="search" /></F.Field><F.Field label="Email" error="That address is missing an @"><F.Input defaultValue="hana.studio" /></F.Field><F.Select options={[{ value: "a", label: "This month" }, { value: "b", label: "Last month" }]} defaultValue="a" /><F.Combobox /><F.Textarea placeholder="Notes" /></F.Card></Item>
    <Item name="InputGroup, InputCopy, TagInput, OTPInput"><div className="flex flex-col gap-3"><F.InputGroup><F.InputField label="Name" defaultValue="Hana" /><F.InputField label="Role" defaultValue="Designer" /></F.InputGroup><F.InputCopy value="formic.studio/northwind" /><F.TagInput /><F.OTPInput /></div></Item>
    <Item name="Switch, Checkbox, Slider, Progress"><F.Card className="flex flex-col gap-4 p-4"><div className="flex items-center gap-4"><F.Switch label="Reminders" on onToggle={() => {}} /><F.Checkbox label="Done" checked onChange={() => {}} /><F.Checkbox label="Not yet" checked={false} onChange={() => {}} /></div><F.Slider /><F.RangeSlider /><F.Progress value={62} label="Used" /><F.Progress value={62} label="Used" segments={12} tone="bright" /><F.Progress value={62} label="Used" size="lg" tone="bright" rest="stripes" /></F.Card></Item>
    <Item name="Chip, Badge, Avatar, Rating"><F.Card className="flex flex-wrap items-center gap-2 p-4"><F.Chip>Design</F.Chip><F.Chip tone="inset">Web</F.Chip><F.Badge tone="green">Paid</F.Badge><F.Badge tone="red">Late</F.Badge><F.Badge tone="orange">Waiting</F.Badge><F.Badge tone="neutral">Draft</F.Badge><F.Avatar name="Hana Mulugeta" /><F.AvatarGroup ring="surface" /><F.Rating value={4} /><F.Shortcut keys={["⌘", "K"]} /></F.Card></Item>
    <Item name="FilterBar" wide><F.FilterBar leading="Filters"><F.Select width="w-40" options={[{ value: "a", label: "All clients" }]} defaultValue="a" /></F.FilterBar></Item>
    <Item name="DatePicker, DateRangePicker"><div className="flex flex-wrap gap-2"><F.DatePicker /><F.DateRangePicker /></div></Item>
    <Item name="Calendar"><F.Calendar /></Item>
    <Item name="ColorPicker"><F.ColorPicker /></Item>
    <Item name="FileDropzone"><F.FileDropzone /></Item>
  </>,
  menus: () => <>
    <Item name="TopNav" wide><F.TopNav theme="light" onTheme={() => {}} /></Item>
    <Item name="TopBar" wide><F.TopBar notifications={3} theme="light" onTheme={() => {}} /></Item>
    <Item name="Tabs"><div className="flex flex-col gap-4"><F.Tabs /><F.Tabs variant="subtle" /><F.Tabs variant="pill" /></div></Item>
    <Item name="Breadcrumbs, Pagination, Menubar, Steps"><div className="flex flex-col gap-4"><F.Breadcrumbs /><F.Pagination page={3} pageCount={9} onChange={() => {}} /><F.Menubar /><F.Steps /></div></Item>
    <Item name="AppSidebar"><div className="h-130"><F.AppSidebar theme="light" onTheme={() => {}} /></div></Item>
    <Item name="AppSidebar, collapsed"><div className="h-130"><F.AppSidebar defaultVariant="rail" /></div></Item>
    <Item name="ProjectSidebar"><div className="h-130"><F.ProjectSidebar layout="edge" open /></div></Item>
    <Item name="SidebarNav"><div className="h-130"><F.SidebarNav /></div></Item>
  </>,
  cards: () => <>
    <Item name="StatCard" wide><div className="grid gap-3.5 sm:grid-cols-3"><F.StatCard layout="figure" tone="bright" label="Collected" display="432K" delta="+31%" caption="vs Nov" trend={[2, 3, 2, 4, 4, 6]} trendKind="bars" highlight={5} onOpen={() => {}} /><F.StatCard layout="figure" tone="ink" label="Owed" display="612K" delta="-8%" caption="5 clients" onOpen={() => {}} /><F.StatCard label="Hours worked" value={146} icon="clock" delta="+9h" caption="This month" trend={[2, 3, 2, 4, 4, 6]} /></div></Item>
    <Item name="StatStrip" wide><F.StatStrip /></Item>
    <Item name="PickList"><F.Panel title="Who to chase"><F.PickList /></F.Panel></Item>
    <Item name="LevelTiles" wide><F.LevelTiles onPick={() => {}} /></Item>
    <Item name="BankCards"><F.BankCards /></Item>
    <Item name="MoneyList"><F.Panel title="Payments"><F.MoneyList onApprove={() => {}} onSkip={() => {}} /></F.Panel></Item>
    <Item name="QuickActions"><F.QuickActions /></Item>
    <Item name="Board" wide><F.Board onOpen={() => {}} /></Item>
    <Item name="DayPlan" wide><F.Panel title="Today at the studio"><F.DayPlan now={13.4} /></F.Panel></Item>
    <Item name="InsightCards" wide><F.CompareCard /></Item>
    <Item name="RecommendationCard"><F.RecommendationCard /></Item>
    <Item name="ApprovalCard"><F.ApprovalCard /></Item>
    <Item name="Accordion"><F.Accordion /></Item>
    <Item name="Timeline"><F.Timeline /></Item>
  </>,
  charts: () => <>
    <Item name="BarChart"><F.Panel title="Money collected"><F.BarChart shape="capsule" rest="stripes" highlight={3} callout="432K" axis labels={["Sep", "Oct", "Nov", "Dec"]} series={[{ name: "Collected", values: [196, 301, 330, 432] }]} /></F.Panel></Item>
    <Item name="LineChart"><F.Panel title="Site visits"><F.LineChart axis curve="smooth" callout={{ index: 2, label: "790" }} labels={["Mon", "Tue", "Wed", "Thu", "Fri"]} series={[{ name: "Visits", color: "bright", values: [451, 641, 790, 675, 470] }]} /></F.Panel></Item>
    <Item name="Funnel"><F.Panel title="From visit to signature"><F.Funnel /></F.Panel></Item>
    <Item name="HeatGrid"><F.Panel title="When people visit"><F.HeatGrid /></F.Panel></Item>
    <Item name="DonutChart"><F.Panel title="Where it came from"><F.DonutChart thick legend="list" segments={[{ name: "Websites", value: 46, color: "bright" }, { name: "Brand", value: 28, color: "ink" }, { name: "Other", value: 26, color: "rest" }]} /></F.Panel></Item>
    <Item name="FlowBars" wide><F.Panel title="In and out"><F.FlowBars /></F.Panel></Item>
    <Item name="RulerBar"><F.Panel title="Tax set aside"><F.RulerBar /></F.Panel></Item>
    <Item name="Gauge, half"><F.Panel title="Goal"><F.Gauge shape="half" percent={72} label="of the goal" /></F.Panel></Item>
    <Item name="Gauge"><F.Panel title="Target"><F.Gauge percent={72} /></F.Panel></Item>
    <Item name="BarList"><F.Panel title="Top services"><F.BarList /></F.Panel></Item>
    <Item name="ShareBar"><F.Panel title="Share"><F.ShareBar /></F.Panel></Item>
    <Item name="RadarChart"><F.Panel title="Profile"><F.RadarChart /></F.Panel></Item>
    <Item name="ScatterChart"><F.Panel title="Size and speed"><F.ScatterChart /></F.Panel></Item>
    <Item name="ActivityCalendar" wide><F.Panel title="Activity"><F.ActivityCalendar /></F.Panel></Item>
  </>,
  tables: () => <>
    <Item name="RecordsTable" wide><F.RecordsTable /></Item>
    <Item name="FilterTable" wide><F.FilterTable /></Item>
    <Item name="DiffTable" wide><F.DiffTable /></Item>
    <Item name="FileTree"><F.FileTree /></Item>
    <Item name="TaskRows"><F.TaskRows /></Item>
  </>,
  chat: () => <>
    <Item name="ChatThread"><F.ChatThread /></Item>
    <Item name="PromptBar"><F.PromptBar /></Item>
    <Item name="ToolCall, Terminal"><div className="flex flex-col gap-3"><F.ToolCalls /><F.Terminal /></div></Item>
    <Item name="AskUserQuestions"><F.AskUserQuestions /></Item>
    <Item name="ApprovalFlow"><F.ApprovalFlow /></Item>
    <Item name="Thinking"><div className="flex flex-col gap-3"><F.ThinkingState /><F.ThinkingIndicator /></div></Item>
    <Item name="CodeBlock"><F.CodeBlock /></Item>
    <Item name="ContextMeter, ModelSelector"><div className="flex gap-3"><F.ContextMeter /><F.ModelSelector /></div></Item>
    <Item name="ChatComposer"><F.ChatComposer /></Item>
    <Item name="Sources"><F.Sources /></Item>
  </>,
  overlays: () => <Overlays />,
};

function Page() {
  const [hash, setHash] = useState(location.hash.slice(1));
  useEffect(() => { const on = () => setHash(location.hash.slice(1)); addEventListener("hashchange", on); return () => removeEventListener("hashchange", on); }, []);
  const [group = "controls", theme = "light", look = "spark", palette = "paper"] = hash.split("-").map((x) => x || undefined);
  useEffect(() => {
    const d = document.documentElement.dataset;
    d.theme = theme;
    if (look === "classic") { delete d.look; delete d.mood; } else { d.look = "bold"; d.mood = look; }
    if (palette === "paper") delete d.palette; else d.palette = palette;
  }, [theme, look, palette]);
  const go = (g: string, t: string, l: string) => { location.hash = [g, t, l, palette].join("-"); };
  const link = (label: string, on: boolean, act: () => void) => <button key={label} type="button" aria-pressed={on} onClick={act} className={`h-8 rounded-full px-3 text-body ${on ? "bg-ink text-canvas" : "text-ink-2"}`}>{label}</button>;
  return (
    <div className="min-h-dvh bg-canvas p-6">
      <nav aria-label="What to show" className="mb-6 flex flex-wrap gap-1">{GROUPS.map((g) => link(g, g === group, () => go(g, theme, look)))}<span className="w-4" />{LOOKS.map((l) => link(l, l === look, () => go(group, theme, l)))}<span className="w-4" />{["light", "dark"].map((t) => link(t, t === theme, () => go(group, t, look)))}</nav>
      <div key={group} className="grid gap-x-6 gap-y-8 lg:grid-cols-2">{VIEWS[GROUPS.find((g) => g === group) ?? "controls"]()}</div>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<ToastProvider><Page /></ToastProvider>);
