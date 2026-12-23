"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  resetProjectPhases,
  saveProjectPhases,
  updateProjectStatus,
} from "@/app/(studio)/process/actions";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";
import { normalizePhases, type ProcessPhase } from "@/lib/process";

const STATUS_STYLES: Record<string, string> = {
  Active: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  "In Review": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  "On Hold": "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  Completed: "bg-sky-500/15 text-sky-300 border-sky-500/30",
};

export function ProjectDetail({
  project,
}: {
  project: {
    id: string;
    name: string;
    status: string;
    phases: unknown;
  };
}) {
  const router = useRouter();
  const { toast } = useUi();
  const [phases, setPhases] = useState<ProcessPhase[]>(() => normalizePhases(project.phases));
  const [status, setStatus] = useState(project.status);
  const [selectedPhaseIndex, setSelectedPhaseIndex] = useState(() => {
    const n = normalizePhases(project.phases).length;
    return n > 3 ? 3 : 0;
  });
  const [selectedItemIndex, setSelectedItemIndex] = useState(0);
  const [taskScope, setTaskScope] = useState<"item" | "phase">("item");
  const [search, setSearch] = useState("");
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [newItem, setNewItem] = useState("");
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [lengthOpen, setLengthOpen] = useState(false);
  const [lengthValue, setLengthValue] = useState("");
  const [addPhaseOpen, setAddPhaseOpen] = useState(false);
  const [phaseName, setPhaseName] = useState("");
  const [phaseLength, setPhaseLength] = useState("1 week");

  useEffect(() => {
    setPhases(normalizePhases(project.phases));
  }, [project.phases]);

  useEffect(() => {
    setStatus(project.status);
  }, [project.status]);

  function commit(next: ProcessPhase[]) {
    setPhases(next);
    saveProjectPhases(project.id, next)
      .then(() => router.refresh())
      .catch(() => toast("Could not save changes"));
  }

  const phase = phases[selectedPhaseIndex] ?? phases[0];
  const activeItem = phase?.items[selectedItemIndex] ?? phase?.items[0];

  function selectPhase(idx: number) {
    setSelectedPhaseIndex(idx);
    setSelectedItemIndex(0);
  }

  function toggleTaskDone(iIdx: number, tIdx: number) {
    commit(
      phases.map((p, pi) =>
        pi !== selectedPhaseIndex
          ? p
          : {
              ...p,
              items: p.items.map((it, ii) =>
                ii !== iIdx
                  ? it
                  : {
                      ...it,
                      tasks: it.tasks.map((t, ti) =>
                        ti !== tIdx ? t : { ...t, completed: !t.completed },
                      ),
                    },
              ),
            },
      ),
    );
  }

  function toggleSubtaskDone(iIdx: number, tIdx: number, sIdx: number) {
    commit(
      phases.map((p, pi) =>
        pi !== selectedPhaseIndex
          ? p
          : {
              ...p,
              items: p.items.map((it, ii) =>
                ii !== iIdx
                  ? it
                  : {
                      ...it,
                      tasks: it.tasks.map((t, ti) =>
                        ti !== tIdx
                          ? t
                          : {
                              ...t,
                              subtasks: t.subtasks!.map((s, si) =>
                                si !== sIdx ? s : { ...s, completed: !s.completed },
                              ),
                            },
                      ),
                    },
              ),
            },
      ),
    );
  }

  function addSubtask(iIdx: number, tIdx: number) {
    commit(
      phases.map((p, pi) =>
        pi !== selectedPhaseIndex
          ? p
          : {
              ...p,
              items: p.items.map((it, ii) =>
                ii !== iIdx
                  ? it
                  : {
                      ...it,
                      tasks: it.tasks.map((t, ti) =>
                        ti !== tIdx
                          ? t
                          : {
                              ...t,
                              subtasks: [
                                ...t.subtasks,
                                { title: "Quality review check", completed: false },
                              ],
                            },
                      ),
                    },
              ),
            },
      ),
    );
    toast("Subtask added");
  }

  function submitNewItem(e: React.FormEvent) {
    e.preventDefault();
    const v = newItem.trim();
    if (!v || !phase) return;
    const next = phases.map((p, pi) =>
      pi !== selectedPhaseIndex
        ? p
        : {
            ...p,
            items: [...p.items, { id: `i-${Date.now()}`, title: v, tasks: [] }],
          },
    );
    setSelectedItemIndex((phase.items.length || 0));
    setNewItem("");
    setAddItemOpen(false);
    commit(next);
  }

  function submitNewTask(e: React.FormEvent) {
    e.preventDefault();
    const v = newTask.trim();
    if (!v || !phase) return;
    const targetIdx = selectedItemIndex;
    const next = phases.map((p, pi) =>
      pi !== selectedPhaseIndex
        ? p
        : {
            ...p,
            items: p.items.map((it, ii) =>
              ii !== targetIdx
                ? it
                : {
                    ...it,
                    tasks: [
                      ...it.tasks,
                      { id: `t-${Date.now()}`, title: v, completed: false, subtasks: [] },
                    ],
                  },
            ),
          },
    );
    setNewTask("");
    setAddTaskOpen(false);
    commit(next);
  }

  function savePhaseLength(e: React.FormEvent) {
    e.preventDefault();
    const v = lengthValue.trim();
    if (!v || !phase) return;
    setLengthOpen(false);
    commit(phases.map((p, pi) => (pi === selectedPhaseIndex ? { ...p, length: v } : p)));
  }

  function submitNewPhase(e: React.FormEvent) {
    e.preventDefault();
    const name = phaseName.trim();
    if (!name) return;
    const length = phaseLength.trim() || "1 week";
    const next = [
      ...phases,
      {
        id: `p-${Date.now()}`,
        name,
        length,
        items: [{ id: `i-${Date.now()}`, title: `${name} deliverable`, tasks: [] }],
      },
    ];
    setAddPhaseOpen(false);
    setPhaseName("");
    setPhaseLength("1 week");
    setSelectedPhaseIndex(next.length - 1);
    setSelectedItemIndex(0);
    commit(next);
  }

  async function changeStatus(value: string) {
    setStatus(value);
    await updateProjectStatus(project.id, value);
    toast(`Project status: ${value}`);
    router.refresh();
  }

  async function reset() {
    await resetProjectPhases(project.id);
    toast("Template reset");
    router.refresh();
  }

  const searchLower = search.trim().toLowerCase();
  const taskRows =
    taskScope === "phase"
      ? (phase?.items ?? []).flatMap((it, iIdx) =>
          it.tasks.map((t, tIdx) => ({ iIdx, tIdx, t })),
        )
      : activeItem
        ? activeItem.tasks.map((t, tIdx) => ({ iIdx: selectedItemIndex, tIdx, t }))
        : [];
  const visibleTasks = taskRows.filter(
    ({ t }) => !searchLower || t.title.toLowerCase().includes(searchLower),
  );

  return (
    <section className="flex-1 flex flex-col overflow-hidden bg-canvas">
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-[48px] px-4 sm:px-6 border-b border-hairline flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => router.push("/process")}
              className="px-2 py-1 rounded-[7px] bg-[#161619] border border-[#28282D] hover:border-[#3A3A44] text-[12px] text-textSecondary hover:text-white shrink-0"
            >
              ← Projects
            </button>
            <h2 className="text-[14px] font-semibold text-white truncate">{project.name}</h2>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                STATUS_STYLES[status] ?? STATUS_STYLES.Active
              } shrink-0`}
            >
              {status}
            </span>
            <span className="hidden sm:inline px-2 py-0.5 rounded bg-[#141417] border border-hairline text-[11px] text-textSecondary shrink-0">
              {phases.length} phases
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter tasks..."
              className="hidden sm:block w-36 bg-[#121214] border border-hairline rounded-lg px-2.5 py-1 text-[12px] text-white outline-none"
            />
            <Select
              value={status}
              onChange={changeStatus}
              aria-label="Project status"
              className="w-auto bg-[#161619] border border-[#28282D] hover:border-[#3A3A44] rounded-[8px] px-2 py-1 text-[12px] text-white"
              options={["Active", "In Review", "On Hold", "Completed"].map((s) => ({ value: s, label: s }))}
            />
            <button
              onClick={reset}
              className="px-2.5 py-1 rounded-[8px] bg-[#161619] border border-[#28282D] text-[12px] text-textSecondary hover:text-white"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
          <div className="max-w-[1160px] mx-auto flex flex-col lg:flex-row items-start gap-6">
            <div className="w-full lg:w-[276px] shrink-0">
              <div className="flex flex-col">
                {phases.map((p, idx) => {
                  const active = idx === selectedPhaseIndex;
                  return (
                    <div key={p.id}>
                      {idx > 0 ? <div className="phase-connector-line" /> : null}
                      <button
                        onClick={() => selectPhase(idx)}
                        className={`w-full px-4 py-3 rounded-[12px] border text-left flex items-center justify-between transition-colors ${
                          active
                            ? "bg-[#1D1D22] border-hairlineLight text-white"
                            : "bg-surface border-hairline text-textSecondary hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                              active ? "bg-white text-canvas" : "bg-[#25252B] text-textSecondary"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-[13px] font-medium truncate">{p.name}</span>
                        </div>
                        <span className="text-[11px] text-textMuted shrink-0">{p.length}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="phase-connector-line" />
              <button
                onClick={() => setAddPhaseOpen(true)}
                className="w-full py-3 rounded-[12px] border border-dashed border-[#2A2A30] hover:border-[#42424A] text-[13px] text-textSecondary hover:text-white"
              >
                + Add a phase
              </button>
            </div>

            {phase ? (
              <div className="w-full flex-1 bg-surface border border-hairlineLight rounded-[14px] overflow-hidden flex flex-col min-h-[520px]">
                <div className="px-5 py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-white text-canvas text-[12px] font-bold flex items-center justify-center">
                      {selectedPhaseIndex + 1}
                    </span>
                    <h3 className="text-[15px] font-semibold text-white">{phase.name}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-[#0E0E10] border border-hairline rounded-[8px] p-0.5 text-[11px]">
                      <button
                        onClick={() => setTaskScope("item")}
                        className={`px-2.5 py-1 rounded-[6px] ${
                          taskScope === "item"
                            ? "bg-[#1E1E22] text-white"
                            : "text-textSecondary hover:text-white"
                        }`}
                      >
                        By deliverable
                      </button>
                      <button
                        onClick={() => setTaskScope("phase")}
                        className={`px-2.5 py-1 rounded-[6px] ${
                          taskScope === "phase"
                            ? "bg-[#1E1E22] text-white"
                            : "text-textSecondary hover:text-white"
                        }`}
                      >
                        All phase tasks
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        setLengthValue(phase.length);
                        setLengthOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-[8px] border border-dashed border-[#2E2E35] text-[12px] text-textSecondary hover:text-white"
                    >
                      ⏱ <span>{phase.length}</span>
                    </button>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-hairline">
                  <div className="md:col-span-5 flex flex-col">
                    <div className="px-5 py-2.5 border-b border-hairline flex items-center justify-between text-[12px] text-textSecondary">
                      <span>Items</span>
                      <span className="text-[11px] text-textMuted">
                        {phase.items.length} deliverables
                      </span>
                    </div>
                    <div className="p-3 space-y-1 flex-1 overflow-y-auto">
                      {phase.items.map((item, iIdx) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setSelectedItemIndex(iIdx);
                            setTaskScope("item");
                          }}
                          className={`w-full cursor-pointer px-3 py-2 rounded-[8px] text-[13px] flex justify-between gap-2 text-left ${
                            taskScope === "item" && iIdx === selectedItemIndex
                              ? "bg-[#1D1D21] text-white font-medium"
                              : "text-textSecondary hover:text-white hover:bg-[#17171B]"
                          }`}
                        >
                          <span className="truncate">{item.title}</span>
                          <span className="text-[11px] text-textMuted shrink-0">
                            {item.tasks.length}
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className="px-4 pb-4">
                      {addItemOpen ? (
                        <form onSubmit={submitNewItem} className="flex gap-1.5 mb-2">
                          <input
                            type="text"
                            autoFocus
                            value={newItem}
                            onChange={(e) => setNewItem(e.target.value)}
                            placeholder="Deliverable title..."
                            className="flex-1 min-w-0 bg-[#0E0E10] border border-hairlineLight rounded-[8px] px-2.5 py-1.5 text-[12.5px] text-white outline-none"
                          />
                          <button
                            type="submit"
                            className="px-2.5 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold"
                          >
                            Add
                          </button>
                        </form>
                      ) : (
                        <button
                          onClick={() => setAddItemOpen(true)}
                          className="w-full text-left px-2.5 py-1.5 rounded-[8px] text-[13px] text-textSecondary hover:text-white hover:bg-[#19191D]"
                        >
                          + Add an item
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-7 flex flex-col">
                    <div className="px-5 py-2.5 border-b border-hairline flex items-center justify-between text-[12px] text-textSecondary">
                      <div>
                        Tasks{" "}
                        <span className="text-textMuted">
                          {taskScope === "phase"
                            ? "· All"
                            : activeItem
                              ? `· ${activeItem.title}`
                              : ""}
                        </span>
                      </div>
                      <span className="text-[11px] text-textMuted">
                        {visibleTasks.length} tasks
                      </span>
                    </div>
                    <div className="p-3.5 space-y-1 flex-1 overflow-y-auto">
                      {visibleTasks.map(({ iIdx, tIdx, t }) => (
                        <div key={t.id} className="px-2 py-2 rounded-[8px] hover:bg-[#17171B]">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              onClick={() => toggleTaskDone(iIdx, tIdx)}
                              className={`flex items-center gap-2.5 text-left text-[13px] ${
                                t.completed ? "line-through text-textMuted" : "text-white"
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded-full border ${
                                  t.completed
                                    ? "bg-white border-white text-canvas"
                                    : "border-zinc-500"
                                } flex items-center justify-center text-[10px] shrink-0`}
                              >
                                {t.completed ? "✓" : ""}
                              </span>
                              <span>{t.title}</span>
                            </button>
                            <button
                              onClick={() => addSubtask(iIdx, tIdx)}
                              className="text-[10.5px] px-1.5 py-0.5 rounded bg-[#1E1E23] text-textSecondary hover:text-white shrink-0"
                            >
                              + Sub
                            </button>
                          </div>
                          {t.subtasks.map((s, sIdx) => (
                            <button
                              key={`${t.id}-${sIdx}`}
                              onClick={() => toggleSubtaskDone(iIdx, tIdx, sIdx)}
                              className={`block text-left cursor-pointer pl-7 pt-1 text-[12px] ${
                                s.completed ? "line-through text-textMuted" : "text-textSecondary"
                              }`}
                            >
                              ↳ {s.title}
                            </button>
                          ))}
                        </div>
                      ))}
                      {visibleTasks.length === 0 ? (
                        <div className="px-2 py-3 text-[12px] text-textMuted">No tasks found.</div>
                      ) : null}
                    </div>
                    <div className="px-5 pb-4">
                      {addTaskOpen ? (
                        <form onSubmit={submitNewTask} className="flex gap-1.5 mb-2">
                          <input
                            type="text"
                            autoFocus
                            value={newTask}
                            onChange={(e) => setNewTask(e.target.value)}
                            placeholder="New task title..."
                            className="flex-1 min-w-0 bg-[#0E0E10] border border-hairlineLight rounded-[8px] px-2.5 py-1.5 text-[12.5px] text-white outline-none"
                          />
                          <button
                            type="submit"
                            className="px-2.5 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold"
                          >
                            Add
                          </button>
                        </form>
                      ) : (
                        <button
                          onClick={() => {
                            if (!activeItem && taskScope === "item") {
                              toast("Add a deliverable first");
                              return;
                            }
                            setAddTaskOpen(true);
                          }}
                          className="w-full text-left px-2 py-1.5 rounded-[8px] text-[13px] text-textSecondary hover:text-white hover:bg-[#19191D]"
                        >
                          + Add a task
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {lengthOpen ? (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-surface border border-hairlineLight rounded-[14px] w-full max-w-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[14px] font-semibold text-white">Set Phase Duration</h3>
              <button
                onClick={() => setLengthOpen(false)}
                className="text-textSecondary hover:text-white text-lg"
              >
                &times;
              </button>
            </div>
            <form onSubmit={savePhaseLength} className="space-y-3">
              <input
                type="text"
                required
                value={lengthValue}
                onChange={(e) => setLengthValue(e.target.value)}
                className="w-full bg-[#0C0C0D] border border-hairline rounded-[9px] px-3 py-2 text-[13px] text-white outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setLengthOpen(false)}
                  className="px-3 py-1.5 rounded-[8px] bg-[#18181C] text-[12px] text-textSecondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {addPhaseOpen ? (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-surface border border-hairlineLight rounded-[14px] w-full max-w-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[14px] font-semibold text-white">Add New Phase</h3>
              <button
                onClick={() => setAddPhaseOpen(false)}
                className="text-textSecondary hover:text-white text-lg"
              >
                &times;
              </button>
            </div>
            <form onSubmit={submitNewPhase} className="space-y-3">
              <input
                type="text"
                required
                value={phaseName}
                onChange={(e) => setPhaseName(e.target.value)}
                placeholder="Phase name"
                className="w-full bg-[#0C0C0D] border border-hairline rounded-[9px] px-3 py-2 text-[13px] text-white outline-none"
              />
              <input
                type="text"
                value={phaseLength}
                onChange={(e) => setPhaseLength(e.target.value)}
                className="w-full bg-[#0C0C0D] border border-hairline rounded-[9px] px-3 py-2 text-[13px] text-white outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddPhaseOpen(false)}
                  className="px-3 py-1.5 rounded-[8px] bg-[#18181C] text-[12px] text-textSecondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold"
                >
                  Add phase
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}
