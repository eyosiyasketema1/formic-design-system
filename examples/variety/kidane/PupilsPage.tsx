/* Brief
   Reader:   the head of the school, looking for a pupil or a class
   Question: how is each pupil doing, and who is climbing or slipping?
   Action:   open one pupil and book a talk
   Size:     page (the list behind the dashboard)
   Register: balanced
*/
import { useState } from "react";
import Button from "@/formic/components/Button";
import { DataTable, PersonCell, RowActions, StatusCell } from "@/formic/components/DataTable";
import Drawer from "@/formic/components/Drawer";
import EmptyState from "@/formic/components/EmptyState";
import FilterBar from "@/formic/components/FilterBar";
import Input from "@/formic/components/Input";
import Panel from "@/formic/components/Panel";
import Select from "@/formic/components/Select";
import { Delta } from "@/formic/components/StatCard";
import { BarChart, Sparkline } from "@/formic/components/charts";
import { Avatar, Badge, type BadgeTone } from "@/formic/components/primitives";
import { BY_MOVE, BY_NEED, CLASSES, LESSONS_SO_FAR, MARKS, averageOf, classOf, missedOf, movedOf, statusOf, NO_FILTER, type Pupil, type PupilFilter, type Status } from "./data";
import { PupilProgress, TalkButton } from "./PupilProgress";

const PAGE_SIZE = 10;
const STATUS: Record<Status, { label: string; tone: BadgeTone }> = {
  behind: { label: "Behind", tone: "red" },
  steady: { label: "Steady", tone: "neutral" },
  well: { label: "Doing well", tone: "green" },
};

export default function PupilsPage({ filter, onFilter, talks, onTalk }: { filter: PupilFilter; onFilter: (filter: PupilFilter) => void; talks: string[]; onTalk: (pupil: Pupil) => void }) {
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const change = (part: Partial<PupilFilter>) => { onFilter({ ...filter, ...part }); setPage(1); };
  const clear = () => { onFilter(NO_FILTER); setPage(1); };
  const words = filter.query.trim().toLowerCase();
  const found = BY_NEED.filter((pupil) =>
    (filter.classId === "all" || pupil.classId === filter.classId)
    && (filter.status === "all" || statusOf(pupil) === filter.status)
    && pupil.name.toLowerCase().includes(words));
  const open = BY_NEED.find((pupil) => pupil.id === openId);
  const top = MARKS.reduce((best, m, i) => (m.count > MARKS[best].count ? i : best), 0);
  const moves = [{ title: "Climbing", rows: BY_MOVE.slice(0, 3) }, { title: "Slipping", rows: [...BY_MOVE].reverse().slice(0, 3) }];
  return (
    <div className="flex flex-col gap-3.5">
      <div className="motion-cards grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-[5fr_4fr_4fr]">
        <Panel title="Last quiz" tone="bright" padding="lg" className="md:col-span-2 xl:col-span-1" actions={<Badge>Marks in percent</Badge>}>
          <BarChart fill height={180} shape="capsule" rest="stripes" highlight={top} valuePosition="bar" labels={MARKS.map((m) => m.label)} series={[{ name: "Pupils", values: MARKS.map((m) => m.count) }]} />
        </Panel>
        {moves.map((m) => (
          <Panel key={m.title} title={m.title} actions={<Badge>Since week 4</Badge>} bodyClassName="justify-around gap-3">
            {m.rows.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <Avatar name={p.name} size="lg" />
                <span className="min-w-0 flex-1"><span className="block truncate text-body font-medium text-ink">{p.name}</span><span className="block truncate text-caption text-ink-2">{classOf(p).name}</span></span>
                <span className="w-14 shrink-0"><Sparkline values={p.quizzes} area={false} smooth /></span>
                <Delta tone={movedOf(p) < 0 ? "down" : "up"}>{Math.abs(movedOf(p))}</Delta>
              </div>
            ))}
          </Panel>
        ))}
      </div>
      <FilterBar
        active={Number(filter.classId !== "all") + Number(filter.status !== "all")}
        onClear={() => change({ classId: "all", status: "all" })}
        search={<Input type="search" width="w-56" leadingIcon="search" aria-label="Search pupils" placeholder="Search pupils" value={filter.query} onChange={(event) => change({ query: event.target.value })} />}
      >
        <Select width="w-40" value={filter.classId} onChange={(classId) => change({ classId })} options={[{ value: "all", label: "All classes" }, ...CLASSES.map((item) => ({ value: item.id, label: item.name }))]} />
        <Select width="w-40" value={filter.status} onChange={(status) => change({ status: status as PupilFilter["status"] })} options={[{ value: "all", label: "All pupils" }, ...Object.entries(STATUS).map(([value, item]) => ({ value, label: item.label }))]} />
      </FilterBar>
      <DataTable
        label="Pupils"
        rows={found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
        total={found.length}
        pageSize={PAGE_SIZE}
        page={page}
        onPageChange={setPage}
        onRowClick={(pupil) => setOpenId(pupil.id)}
        actions={(pupil) => <RowActions onView={() => setOpenId(pupil.id)} />}
        empty={<EmptyState size="sm" kind={words ? "search" : "filter"} query={words ? filter.query.trim() : undefined} action={<Button variant="secondary" onClick={clear}>Clear</Button>} />}
        columns={[
          { key: "name", header: "Pupil", render: (pupil) => <PersonCell name={pupil.name} detail={classOf(pupil).name} /> },
          { key: "status", header: "Doing", width: "230px", render: (pupil) => (
            <span className="flex gap-2">
              <StatusCell tone={STATUS[statusOf(pupil)].tone}>{STATUS[statusOf(pupil)].label}</StatusCell>
              {talks.includes(pupil.id) && <StatusCell>Talk booked</StatusCell>}
            </span>
          ) },
          { key: "average", header: "4-week average", width: "140px", align: "end", render: (pupil) => <span className="tabular-nums">{averageOf(pupil)}%</span> },
          { key: "latest", header: "Last quiz", width: "110px", align: "end", render: (pupil) => <span className="tabular-nums">{pupil.quizzes[pupil.quizzes.length - 1]}%</span> },
          { key: "missed", header: "Lessons missed", width: "140px", align: "end", render: (pupil) => <span className="tabular-nums">{missedOf(pupil)} of {LESSONS_SO_FAR}</span> },
        ]}
      />
      <Drawer
        open={Boolean(open)}
        onClose={() => setOpenId(null)}
        title={open?.name ?? ""}
        footer={open && <TalkButton booked={talks.includes(open.id)} onToggle={() => onTalk(open)} />}
      >
        {open && (
          <div className="flex flex-col gap-4">
            <p>{classOf(open).name} with {classOf(open).teacher}, next lesson {classOf(open).next} at {classOf(open).time} in {classOf(open).room}.</p>
            <PupilProgress key={open.id} pupil={open} />
          </div>
        )}
      </Drawer>
    </div>
  );
}
