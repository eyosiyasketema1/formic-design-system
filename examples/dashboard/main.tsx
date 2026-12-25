import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import ToastProvider, { useToast } from "../../components/Toast";
import Modern from "./Modern";
import Classic from "./Classic";

/* #after-light, #after-dark, #before-light, #before-dark: index.html frames
   this page and picks one; opened on its own it shows the new look. */
const read = () => {
  const [version, theme] = location.hash.slice(1).split("-");
  return { version: version === "before" ? "before" : "after", theme: (theme === "dark" ? "dark" : "light") as "light" | "dark" };
};

function Page() {
  const [view, setView] = useState(read);
  const toast = useToast();
  useEffect(() => {
    const on = () => setView(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = view.theme;
    if (view.version === "after") root.dataset.look = "bold"; else delete root.dataset.look;
  }, [view]);
  const Dashboard = view.version === "after" ? Modern : Classic;
  return (
    <Dashboard
      key={view.version}
      theme={view.theme}
      onTheme={() => setView((v) => ({ ...v, theme: v.theme === "dark" ? "light" : "dark" }))}
      open={(what) => toast({ title: `${what} would open here` })}
    />
  );
}

createRoot(document.getElementById("root")!).render(<ToastProvider><Page /></ToastProvider>);
