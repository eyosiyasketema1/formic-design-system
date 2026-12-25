/* Brief
   Reader:   the head of Kidane Language School
   Question: how are the pupils doing, and who is falling behind?
   Action:   move between the dashboard and the two lists behind it
   Size:     app (asked for: "a dashboard for Kidane Language School")
   Register: analytical
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import { useToast } from "@/formic/components/Toast";
import ClassesPage from "./ClassesPage";
import Dashboard from "./Dashboard";
import PupilsPage, { NO_FILTER, type PupilFilter } from "./PupilsPage";
import { TODAY, classOf, firstName, type Pupil } from "./data";

type Page = "dashboard" | "pupils" | "classes";
const TITLES: Record<Page, string> = { dashboard: TODAY, pupils: "Pupils", classes: "Classes" };

export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("dashboard");
  const [filter, setFilter] = useState<PupilFilter>(NO_FILTER);
  const [talks, setTalks] = useState<string[]>([]);
  /* on a phone the open menu covers its own close button; a fresh shell starts with it closed */
  const [shell, setShell] = useState(0);

  const openPupils = (part: Partial<PupilFilter>) => { setFilter({ ...NO_FILTER, ...part }); setPage("pupils"); };
  const setTalk = (pupil: Pupil, on: boolean) => setTalks((ids) => (on ? [...ids.filter((id) => id !== pupil.id), pupil.id] : ids.filter((id) => id !== pupil.id)));
  const onTalk = (pupil: Pupil) => {
    const on = !talks.includes(pupil.id);
    const { next, room } = classOf(pupil);
    setTalk(pupil, on);
    toast({
      tone: on ? "success" : "neutral",
      title: on ? `Talk booked with ${firstName(pupil)}` : `Talk with ${firstName(pupil)} cancelled`,
      description: on ? `After class ${next}, ${room}` : undefined,
      action: { label: "Undo", onClick: () => setTalk(pupil, !on) },
    });
  };
  const onSelect = (key: string) => {
    if (key === "pupils") setFilter(NO_FILTER);
    setPage(key as Page);
    if (window.innerWidth < 640) setShell((n) => n + 1);
  };

  return (
    <AppShell
      key={shell}
      workspace={{ name: "Kidane Language School" }}
      title={TITLES[page]}
      active={page}
      onSelect={onSelect}
      sections={[{
        title: "School",
        items: [
          { key: "dashboard", label: "Dashboard", icon: "dashboard" },
          { key: "pupils", label: "Pupils", icon: "users" },
          { key: "classes", label: "Classes", icon: "language" },
        ],
      }]}
    >
      {page === "dashboard" && <Dashboard talks={talks} onTalk={onTalk} onPupils={openPupils} />}
      {page === "pupils" && <PupilsPage filter={filter} onFilter={setFilter} talks={talks} onTalk={onTalk} />}
      {page === "classes" && <ClassesPage onOpen={(classId) => openPupils({ classId })} />}
    </AppShell>
  );
}
