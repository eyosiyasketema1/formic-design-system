/* Brief
   Reader:   the front desk at Selam Clinic, standing, between two patients
   Question: who is waiting, and which rooms are free?
   Action:   send the next patient into a free room
   Size:     app (asked for: "a dashboard for Selam Clinic")
   Register: analytical
*/
import { useState } from "react";
import AppShell from "@/formic/components/AppShell";
import type { AppSidebarSection } from "@/formic/components/AppSidebar";
import ToastProvider, { useToast } from "@/formic/components/Toast";
import Dashboard from "./Dashboard";
import RoomsPage from "./RoomsPage";
import WaitingPage from "./WaitingPage";
import { Badge } from "@/formic/components/primitives";
import { SAMPLE_NOW, SAMPLE_PATIENTS, SAMPLE_ROOMS, timeOf, type Patient, type Room } from "./clinic";

const NAV: AppSidebarSection[] = [{ items: [
  { key: "dashboard", label: "Dashboard", icon: "dashboard" },
  { key: "waiting", label: "Waiting", icon: "users" },
  { key: "rooms", label: "Rooms", icon: "building" },
] }];

function Clinic({ now, startPatients, startRooms }: { now: number; startPatients: Patient[]; startRooms: Room[] }) {
  const toast = useToast();
  const [page, setPage] = useState("dashboard");
  const [patients, setPatients] = useState(startPatients);
  const [rooms, setRooms] = useState(startRooms);
  const [openId, setOpenId] = useState<string | null>(null);

  const waiting = [...patients].sort((a, b) => a.arrived - b.arrived);
  const setUse = (id: string, use: Room["use"]) => setRooms((all) => all.map((room) => (room.id === id ? { ...room, use } : room)));

  const send = (patient: Patient, room: Room) => {
    setPatients((all) => all.filter((p) => p.id !== patient.id));
    setUse(room.id, { patient: patient.name, doctor: patient.doctor });
    setOpenId(null);
    toast({
      title: `${patient.name} sent to ${room.name}`,
      tone: "success",
      action: { label: "Undo", onClick: () => { setPatients((all) => [...all, patient]); setUse(room.id, undefined); setOpenId(patient.id); } },
    });
  };
  const release = (room: Room) => {
    const before = room.use;
    setUse(room.id, undefined);
    toast({ title: `${room.name} is free`, tone: "success", action: { label: "Undo", onClick: () => setUse(room.id, before) } });
  };

  const titles: Record<string, string> = { dashboard: "Today", waiting: "Waiting", rooms: "Rooms" };
  return (
    <AppShell sections={NAV} active={page} onSelect={setPage} workspace={{ name: "Selam Clinic", monogram: "S" }} user={null} title={titles[page]} actions={<Badge>{timeOf(now)}</Badge>}>
      {page === "dashboard" && <Dashboard now={now} waiting={waiting} rooms={rooms} openId={openId} onOpen={setOpenId} onSend={send} onPage={setPage} />}
      {page === "waiting" && <WaitingPage now={now} waiting={waiting} rooms={rooms} onOpen={(id) => { setOpenId(id); setPage("dashboard"); }} />}
      {page === "rooms" && <RoomsPage now={now} rooms={rooms} onRelease={release} onSend={() => setPage("dashboard")} />}
    </AppShell>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Clinic now={SAMPLE_NOW} startPatients={SAMPLE_PATIENTS} startRooms={SAMPLE_ROOMS} />
    </ToastProvider>
  );
}
