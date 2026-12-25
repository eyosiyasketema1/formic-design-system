/* Brief
   Reader:   the head of Abugida Academy
   Question: how are the pupils doing, and who is falling behind?
   Action:   go from the dashboard to a pupil or a class, and book a catch-up lesson
   Size:     app (asked for: "Make a dashboard for Abugida Academy, my language school")
   Register: analytical
*/
import { useEffect, useState } from "react";
import AppShell from "@/formic/components/AppShell";
import type { AppSidebarSection } from "@/formic/components/AppSidebar";
import { useToast } from "@/formic/components/Toast";
import BookCatchUp from "./BookCatchUp";
import Classes from "./Classes";
import Dashboard from "./Dashboard";
import Pupils, { type PupilFilter } from "./Pupils";
import { BEHIND_UNDER, PUPILS, TERM_WEEKS, WATCH_UNDER, WEEK, type CatchUp, type CatchUps } from "./data";

type Page = "dashboard" | "pupils" | "classes";
const NAV: AppSidebarSection[] = [{ items: [
  { key: "dashboard", label: "Dashboard", icon: "dashboard" },
  { key: "pupils", label: "Pupils", icon: "users" },
  { key: "classes", label: "Classes", icon: "language" },
] }];
const EVERYONE: PupilFilter = { classId: "all", status: "all" };
const HEADERS: Record<Page, { title: string; caption?: string }> = {
  dashboard: { title: `Week ${WEEK} of ${TERM_WEEKS}` },
  pupils: { title: "Pupils", caption: `Under ${BEHIND_UNDER}% is behind, ${BEHIND_UNDER} to ${WATCH_UNDER - 1}% is watch, over the last three quizzes.` },
  classes: { title: "Classes" },
};

export default function App() {
  const toast = useToast();
  const [page, setPage] = useState<Page>("dashboard");
  const [filter, setFilter] = useState<PupilFilter>(EVERYONE);
  const [chosen, setChosen] = useState<string | null>(null);
  const [catchUps, setCatchUps] = useState<CatchUps>({});
  const [bookingFor, setBookingFor] = useState<string | null>(null);

  /* AppShell keeps one scrolling <main> for every page, so a page opened from
     a card far down would start half way */
  useEffect(() => { document.querySelector("main")?.scrollTo(0, 0); }, [page]);

  const go = (key: string) => { setFilter(EVERYONE); setPage(key as Page); };
  const openPupils = (next: PupilFilter) => { setFilter(next); setPage("pupils"); };
  const pupil = PUPILS.find((p) => p.id === bookingFor);

  const save = (id: string, name: string, catchUp: CatchUp) => {
    setCatchUps((all) => ({ ...all, [id]: catchUp }));
    setBookingFor(null);
    toast({ tone: "success", title: "Catch-up booked", description: `${name}, ${catchUp.slot}` });
  };
  const remove = (id: string, name: string) => {
    setCatchUps(({ [id]: _gone, ...rest }) => rest);
    setBookingFor(null);
    toast({ title: "Catch-up removed", description: name });
  };

  return (
    <AppShell workspace={{ name: "Abugida Academy" }} sections={NAV} active={page} onSelect={go} {...HEADERS[page]}>
      {page === "dashboard" && (
        <Dashboard
          chosen={chosen}
          onChoose={setChosen}
          catchUps={catchUps}
          onBook={setBookingFor}
          onPupils={(status) => openPupils({ classId: "all", status })}
          onClasses={() => go("classes")}
        />
      )}
      {page === "pupils" && <Pupils key={`${filter.classId}-${filter.status}`} start={filter} catchUps={catchUps} onBook={setBookingFor} />}
      {page === "classes" && <Classes onOpen={(classId) => openPupils({ classId, status: "all" })} />}
      {pupil && (
        <BookCatchUp
          key={pupil.id}
          pupil={pupil}
          current={catchUps[pupil.id]}
          onClose={() => setBookingFor(null)}
          onSave={(catchUp) => save(pupil.id, pupil.name, catchUp)}
          onRemove={() => remove(pupil.id, pupil.name)}
        />
      )}
    </AppShell>
  );
}
