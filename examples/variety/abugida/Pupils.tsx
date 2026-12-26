/* Brief
   Reader:   the head of the school, looking for one pupil or one group
   Question: which pupils are behind, and in what?
   Action:   open a pupil's record and book a catch-up lesson
   Size:     app (the list page behind the dashboard's pupils)
   Register: balanced
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import { DataTable, PersonCell, ProgressCell, RowActions, StatusCell, type DataColumn } from "@/formic/components/DataTable";
import Drawer from "@/formic/components/Drawer";
import EmptyState from "@/formic/components/EmptyState";
import FilterBar from "@/formic/components/FilterBar";
import Input from "@/formic/components/Input";
import Panel from "@/formic/components/Panel";
import Select from "@/formic/components/Select";
import Tabs from "@/formic/components/Tabs";
import { BarChart, BarList } from "@/formic/components/charts";
import { Badge, type BadgeTone } from "@/formic/components/primitives";
import PupilRecord from "./PupilRecord";
import { BANDS, BEHIND_UNDER, CLASSES, LESSONS_HELD, PUPILS, STATUSES, WEEK, countOf, weakIn, type CatchUps, type Pupil, type Status } from "./data";

const PAGE_SIZE = 12;
const TONES: Record<Status, BadgeTone> = { Behind: "red", Watch: "orange", "On track": "green" };
const COLUMNS: DataColumn<Pupil>[] = [
  { key: "name", header: "Pupil", render: (p) => <PersonCell name={p.name} detail={p.className} /> },
  { key: "status", header: "Status", width: "120px", render: (p) => <StatusCell tone={TONES[p.status]}>{p.status}</StatusCell> },
  { key: "average", header: "Last three quizzes", width: "160px", align: "end", render: (p) => <span className="tabular-nums">{p.average}%</span> },
  { key: "attended", header: "Lessons attended", width: "240px", render: (p) => <ProgressCell value={p.attended} max={LESSONS_HELD} label={`${p.name}, lessons attended`} /> },
  { key: "homework", header: "Homework", width: "120px", align: "end", render: (p) => <span className="tabular-nums">{p.homework} of {WEEK}</span> },
];

export type PupilFilter = { classId: string; status: Status | "all" };

export default function Pupils({ start, catchUps, onBook }: { start: PupilFilter; catchUps: CatchUps; onBook: (id: string) => void }) {
  const [classId, setClassId] = useState(start.classId);
  const [status, setStatus] = useState<Status | "all">(start.status);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Pupil | null>(null);

  const words = query.trim().toLowerCase();
  const inClass = PUPILS.filter((p) => classId === "all" || p.classId === classId);
  const rows = inClass.filter((p) => (status === "all" || p.status === status) && p.name.toLowerCase().includes(words));
  const peak = BANDS.reduce((best, b, i) => (b.count > BANDS[best].count ? i : best), 0);
  const clear = () => { setClassId("all"); setStatus("all"); setQuery(""); setPage(1); };

  return (
    <>
      <div className="motion-cards grid grid-cols-1 gap-3.5 lg:grid-cols-[7fr_5fr]">
        <Panel title="Pupils by average" icon="chart" tone="deep" padding="lg" actions={<Badge>Behind is under {BEHIND_UNDER}%</Badge>}>
          <BarChart fill height={190} shape="capsule" rest="stripes" highlight={peak} valuePosition="bar" labels={BANDS.map((b) => b.label)} series={[{ name: "Pupils", values: BANDS.map((b) => b.count) }]} />
        </Panel>
        <Panel title="Hardest skill" icon="target" actions={<Badge>{classId === "all" ? "Whole school" : inClass[0]?.className}</Badge>}><BarList key={classId} fill items={weakIn(inClass)} format={(n) => `${n} pupils`} /></Panel>
      </div>
      <FilterBar
        active={(classId === "all" ? 0 : 1) + (status === "all" ? 0 : 1)}
        onClear={clear}
        search={<Input width="w-56" leadingIcon="search" placeholder="Find a pupil" aria-label="Find a pupil" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />}
      >
        <Select
          width="w-40"
          value={classId}
          onChange={(value) => { setClassId(value); setPage(1); }}
          options={[{ value: "all", label: "All classes" }, ...CLASSES.map((c) => ({ value: c.id, label: c.name }))]}
        />
        <div className="min-w-0">
          <Tabs
            variant="subtle"
            value={status}
            onChange={(key) => { setStatus(key as Status | "all"); setPage(1); }}
            tabs={[{ key: "all", label: `All ${inClass.length}` }, ...STATUSES.map((s) => ({ key: s, label: `${s} ${countOf(s, inClass)}` }))]}
          />
        </div>
      </FilterBar>
      <DataTable
        label="Pupils"
        columns={COLUMNS}
        rows={rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
        total={rows.length}
        pageSize={PAGE_SIZE}
        page={page}
        onPageChange={setPage}
        onRowClick={setOpen}
        actions={(p) => <RowActions onView={() => setOpen(p)} />}
        empty={<EmptyState size="sm" kind={words ? "search" : "filter"} query={query.trim()} action={<Button variant="secondary" size="sm" onClick={clear}>Clear filters</Button>} />}
      />
      <Drawer
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open?.name ?? ""}
        footer={open && (
          /* the drawer closes first, so only one layer holds the focus */
          <Button variant={catchUps[open.id] ? "secondary" : "accent"} onClick={() => { setOpen(null); onBook(open.id); }}>
            {catchUps[open.id] ? "Change catch-up" : "Book catch-up"}
          </Button>
        )}
      >
        {open && <PupilRecord pupil={open} catchUp={catchUps[open.id]} />}
      </Drawer>
    </>
  );
}
