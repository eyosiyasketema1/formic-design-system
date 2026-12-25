import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import ToastProvider, { useToast } from "../../components/Toast";
import Tabs from "../../components/Tabs";
import Modern from "./Modern";
import Classic from "./Classic";

/* The strip on top belongs to the comparison, not to the dashboard. */
function Compare() {
  const query = new URLSearchParams(location.hash.slice(1));
  const [version, setVersion] = useState(query.get("v") === "before" ? "before" : "after");
  const [theme, setTheme] = useState<"light" | "dark">(query.get("t") === "dark" ? "dark" : "light");
  const toast = useToast();
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    if (version === "after") root.dataset.look = "bold"; else delete root.dataset.look;
  }, [version, theme]);
  const flip = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const open = (what: string) => toast({ title: `${what} would open here` });
  const Page = version === "after" ? Modern : Classic;
  return (
    <div className="flex h-dvh flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-3 px-3 pt-3">
        <div className="w-auto"><Tabs variant="pill" value={version} onChange={setVersion} tabs={[{ key: "before", label: "Before" }, { key: "after", label: "After" }]} /></div>
        <div className="w-auto"><Tabs variant="pill" value={theme} onChange={(k) => setTheme(k as "light" | "dark")} tabs={[{ key: "light", label: "Light", icon: "sun" }, { key: "dark", label: "Dark", icon: "moon" }]} /></div>
      </div>
      <div className="min-h-0 flex-1"><Shell key={version}><Page theme={theme} onTheme={flip} open={open} /></Shell></div>
    </div>
  );
}
const Shell = ({ children }: { children: React.ReactNode }) => <div className="h-full [&>div]:h-full!">{children}</div>;

createRoot(document.getElementById("root")!).render(<ToastProvider><Compare /></ToastProvider>);
