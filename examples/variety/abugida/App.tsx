"use client";
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import { farBehind, nearPlan, PUPILS, TERM_WEEKS, WEEK } from "./data";
import Overview from "./Overview";
import Pupils from "./Pupils";
/* Brief
   Reader:   the head of Abugida Academy
   Question: how are the pupils doing, and who is falling behind?
   Action:   open a pupil and plan a catch-up lesson
   Size:     app (asked for: "a dashboard for Abugida Academy, my language school")
   Register: analytical
*/
const NAV = [{ title: "Autumn term", items: [{ key: "overview", label: "Overview", icon: "home" as const }, { key: "pupils", label: "All pupils", icon: "users" as const }] }];

export default function App() {
  const [page, setPage] = useState("overview");
  const [course, setCourse] = useState("all");
  const overview = page === "overview";
  return (
    <AppShell
      sections={NAV}
      active={page}
      onSelect={(key) => { setCourse("all"); setPage(key); }}
      workspace={{ name: "Abugida Academy", monogram: "A" }}
      user={{ name: "School office" }}
      title={overview ? `Week ${WEEK} of ${TERM_WEEKS}` : "All pupils"}
      caption={overview ? `${nearPlan.length} of ${PUPILS.length} pupils are at most one lesson behind. ${farBehind.length} need help now.` : "Those furthest behind come first"}
    >
      {overview
        ? <Overview onCourse={(name) => { setCourse(name); setPage("pupils"); }} />
        : <Pupils key={page} course={course} onCourse={setCourse} />}
    </AppShell>
  );
}
