import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import type { AppSidebarSection } from "@/formic/components/AppSidebar";
import Overview from "./Overview";
import Pupils, { type PupilFilter } from "./Pupils";
import { PUPILS } from "./school";

/* Brief
   Reader:   the head of Kidane Language School, late afternoon, before the evening classes
   Question: how are the pupils doing, and which class and which pupils need me first?
   Action:   open the class that is behind, and message the pupils who are falling behind
   Size:     app (asked for: "a dashboard for Kidane Language School"), two pages
   Register: analytical
   Opening:  tiles (from pick_look: education, Course shelf)
*/
const NAV: AppSidebarSection[] = [
  { title: "School", items: [{ key: "overview", label: "Overview", icon: "home" }, { key: "pupils", label: "Pupils", icon: "users" }] },
];

export default function App() {
  const [page, setPage] = useState("overview");
  const [filter, setFilter] = useState<PupilFilter>({ course: "all", state: "all", query: "" });
  const show = (next: Partial<PupilFilter>) => {
    setFilter({ course: "all", state: "all", query: "", ...next });
    setPage("pupils");
  };
  const overview = page === "overview";
  return (
    <AppShell
      sections={NAV}
      active={page}
      onSelect={(key) => (key === "pupils" ? show({}) : setPage(key))}
      workspace={{ name: "Kidane Language School", monogram: "K" }}
      user={{ name: "School office" }}
      title={overview ? "Kidane Language School" : "Pupils"}
      caption={overview ? "Monday 2 November, four classes tonight" : `${PUPILS.length} pupils in four classes, after 8 lessons`}
    >
      {overview ? <Overview onShow={show} /> : <Pupils filter={filter} onFilter={setFilter} />}
    </AppShell>
  );
}
