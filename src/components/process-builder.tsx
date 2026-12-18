"use client";

import Link from "next/link";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  LENGTH_PRESETS,
  SUBTASK_SUGGESTIONS,
  TEAM_ROLES,
  createInitialPhases,
  type ProcessDeliverable,
  type ProcessPhase,
  type ProcessTask,
} from "@/lib/process-template";

type Scope = "item" | "phase";

type TaskRow = {
  item: ProcessDeliverable;
  iIdx: number;
  task: ProcessTask;
  tIdx: number;
  showGroup: boolean;
};

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ProcessBuilder() {
  const [phases, setPhases] = useState<ProcessPhase[]>(createInitialPhases);
  const [selectedPhase, setSelectedPhase] = useState(3);
  const [selectedItem, setSelectedItem] = useState(0);
  const [scope, setScope] = useState<Scope>("item");
  const [query, setQuery] = useState("");
  const [isDefault, setIsDefault] = useState(true);

  const [addItemOpen, setAddItemOpen] = useState(false);
  const [newItem, setNewItem] = useState("");
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState("");

  const [lengthOpen, setLengthOpen] = useState(false);
  const [lengthInput, setLengthInput] = useState("");

  const [addPhaseOpen, setAddPhaseOpen] = useState(false);
  const [insertAt, setInsertAt] = useState<number | null>(null);
  const [newPhaseName, setNewPhaseName] = useState("");
  const [newPhaseLength, setNewPhaseLength] = useState("1 week");

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }

  function patchPhase(idx: number, fn: (p: ProcessPhase) => ProcessPhase) {
    setPhases((prev) => prev.map((p, i) => (i === idx ? fn(p) : p)));
  }

  const phase = phases[selectedPhase] ?? phases[0];
  const activeIdx = Math.min(selectedItem, Math.max(0, phase.items.length - 1));
  const activeItem = phase.items[activeIdx] ?? null;

  // ---- Derived view data ----
  const needle = query.trim().toLowerCase();
  const rows: TaskRow[] = [];
  let crumb = "";
  if (needle) {
    phase.items.forEach((item, iIdx) => {
      item.tasks.forEach((task, tIdx) => {
        const hit =
          task.title.toLowerCase().includes(needle) ||
          item.title.toLowerCase().includes(needle) ||
          task.subtasks.some((s) => s.title.toLowerCase().includes(needle));
        if (hit) rows.push({ item, iIdx, task, tIdx, showGroup: true });
      });
    });
    crumb = `Filtered "${query.trim()}"`;
  } else if (scope === "phase") {
    phase.items.forEach((item, iIdx) => {
      item.tasks.forEach((task, tIdx) => {
        rows.push({ item, iIdx, task, tIdx, showGroup: tIdx === 0 });
      });
    });
    crumb = `All ${phase.name} tasks`;
  } else if (activeItem) {
    activeItem.tasks.forEach((task, tIdx) => {
      rows.push({ item: activeItem, iIdx: activeIdx, task, tIdx, showGroup: false });
    });
    crumb = activeItem.title;
  }

  const completedPhases = phases.filter(
    (p) =>
      p.items.length > 0 &&
      p.items.every(
        (i) => i.tasks.length > 0 && i.tasks.every((t) => t.completed),
      ),
  ).length;

  // ---- Phase / item selection ----
  function selectPhase(idx: number) {
    setSelectedPhase(idx);
    setSelectedItem(0);
    setAddItemOpen(false);
    setNewItem("");
    setAddTaskOpen(false);
    setNewTask("");
  }

  function selectItem(idx: number) {
    setSelectedItem(idx);
    setScope("item");
  }

  // ---- Task and subtask toggles ----
  function toggleTask(iIdx: number, tIdx: number) {
    patchPhase(selectedPhase, (p) => ({
      ...p,
      items: p.items.map((it, i) =>
        i !== iIdx
          ? it
          : {
              ...it,
              tasks: it.tasks.map((t, j) =>
                j !== tIdx ? t : { ...t, completed: !t.completed },
              ),
            },
      ),
    }));
  }

  function toggleSubtask(iIdx: number, tIdx: number, sIdx: number) {
    patchPhase(selectedPhase, (p) => ({
      ...p,
      items: p.items.map((it, i) =>
        i !== iIdx
          ? it
          : {
              ...it,
              tasks: it.tasks.map((t, j) =>
                j !== tIdx
                  ? t
                  : {
                      ...t,
                      subtasks: t.subtasks.map((s, k) =>
                        k !== sIdx ? s : { ...s, completed: !s.completed },
                      ),
                    },
              ),
            },
      ),
    }));
  }

  function cycleAssignee(iIdx: number, tIdx: number) {
    const current = phase.items[iIdx]?.tasks[tIdx];
    if (!current) return;
    const next = ((current.assignee ?? 0) + 1) % TEAM_ROLES.length;
    patchPhase(selectedPhase, (p) => ({
      ...p,
      items: p.items.map((it, i) =>
        i !== iIdx
          ? it
          : {
              ...it,
              tasks: it.tasks.map((t, j) =>
                j !== tIdx ? t : { ...t, assignee: next === 0 ? null : next },
              ),
            },
      ),
    }));
    const role = next === 0 ? null : TEAM_ROLES[next];
    if (role) showToast(`Assigned to ${role.label}`);
  }

  function addSubtask(iIdx: number, tIdx: number) {
    const task = phase.items[iIdx]?.tasks[tIdx];
    if (!task) return;
    const title = SUBTASK_SUGGESTIONS[task.subtasks.length % SUBTASK_SUGGESTIONS.length];
    patchPhase(selectedPhase, (p) => ({
      ...p,
      items: p.items.map((it, i) =>
        i !== iIdx
          ? it
          : {
              ...it,
              tasks: it.tasks.map((t, j) =>
                j !== tIdx
                  ? t
                  : {
                      ...t,
                      subtasks: [
                        ...t.subtasks,
                        { id: newId("sub"), title, completed: false },
                      ],
                    },
              ),
            },
      ),
    }));
    showToast(`Added subtask to "${task.title}"`);
  }

  // ---- Deliverables ----
  function deleteItem(iIdx: number) {
    if (phase.items.length <= 1) {
      showToast("Each phase requires at least one deliverable item");
      return;
    }
    const removed = phase.items[iIdx];
    if (!removed) return;
    patchPhase(selectedPhase, (p) => ({
      ...p,
      items: p.items.filter((_, i) => i !== iIdx),
    }));
    if (selectedItem >= phase.items.length - 1) {
      setSelectedItem(Math.max(0, phase.items.length - 2));
    } else if (iIdx < selectedItem) {
      setSelectedItem(selectedItem - 1);
    }
    showToast(`Removed "${removed.title}"`);
  }

  function submitNewItem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = newItem.trim();
    if (!title) return;
    patchPhase(selectedPhase, (p) => ({
      ...p,
      items: [...p.items, { id: newId("item"), title, tasks: [] }],
    }));
    setSelectedItem(phase.items.length);
    setScope("item");
    setAddItemOpen(false);
    setNewItem("");
    showToast(`Added deliverable "${title}"`);
  }

  // ---- Tasks ----
  function submitNewTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = newTask.trim();
    if (!title || !activeItem) return;
    patchPhase(selectedPhase, (p) => ({
      ...p,
      items: p.items.map((it, i) =>
        i !== activeIdx
          ? it
          : {
              ...it,
              tasks: [
                ...it.tasks,
                {
                  id: newId("task"),
                  title,
                  completed: false,
                  assignee: null,
                  subtasks: [],
                },
              ],
            },
      ),
    }));
    setAddTaskOpen(false);
    setNewTask("");
    showToast(`Added task "${title}"`);
  }

  // ---- Phase length ----
  function openLengthModal() {
    setLengthInput(phase.length);
    setLengthOpen(true);
  }

  function saveLength(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = lengthInput.trim();
    if (!value) return;
    patchPhase(selectedPhase, (p) => ({ ...p, length: value }));
    setLengthOpen(false);
    showToast(`Updated ${phase.name} duration to ${value}`);
  }

  // ---- Add phase ----
  function openAddPhaseModal(index: number | null) {
    setInsertAt(index);
    setNewPhaseName("");
    setNewPhaseLength("1 week");
    setAddPhaseOpen(true);
  }

  function submitNewPhase(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = newPhaseName.trim();
    if (!name) return;
    const length = newPhaseLength.trim() || "1 week";
    const added: ProcessPhase = {
      id: newId("phase"),
      name,
      length,
      items: [
        {
          id: newId("item"),
          title: `${name} deliverable`,
          tasks: [
            {
              id: newId("task"),
              title: `Define ${name.toLowerCase()} scope`,
              completed: false,
              assignee: null,
              subtasks: [],
            },
          ],
        },
      ],
    };
    const index = insertAt === null ? phases.length : Math.min(insertAt, phases.length);
    setPhases((prev) => {
      const next = [...prev];
      next.splice(index, 0, added);
      return next;
    });
    setSelectedPhase(index);
    setSelectedItem(0);
    setScope("item");
    setAddPhaseOpen(false);
    showToast(`Added phase "${name}"`);
  }

  // ---- Top bar controls ----
  function toggleDefault() {
    const next = !isDefault;
    setIsDefault(next);
    showToast(
      next
        ? "Set as Default Brand Identity template"
        : "Removed Default template badge",
    );
  }

  function resetTemplate() {
    setPhases(createInitialPhases());
    setSelectedPhase(3);
    setSelectedItem(0);
    setScope("item");
    setQuery("");
    setAddItemOpen(false);
    setNewItem("");
    setAddTaskOpen(false);
    setNewTask("");
    showToast("Template reset to default");
  }

  const panelBtn =
    "rounded-[6px] px-2.5 py-1 font-medium transition-colors";
  const panelBtnOn =
    "bg-zinc-900 text-white dark:bg-white/15 dark:text-zinc-100";
  const panelBtnOff =
    "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100";
  const inlineInput =
    "flex-1 min-w-0 rounded-[8px] border border-zinc-300 bg-white px-2.5 py-1.5 text-[13px] outline-none focus:border-zinc-500 dark:border-zinc-600 dark:bg-zinc-950 dark:focus:border-zinc-400";
  const solidBtn =
    "shrink-0 rounded-[8px] bg-zinc-900 px-2.5 py-1.5 text-[12px] font-semibold text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900";
  const modalInput =
    "w-full rounded-[9px] border border-black/10 bg-zinc-50 px-3 py-2 text-[13px] outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-500";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white dark:bg-zinc-950">
      {/* Top header bar */}
      <header className="z-10 flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-black/10 px-4 sm:px-6 dark:border-white/10">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/dashboard"
            aria-label="Back to dashboard"
            className="flex items-center text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </Link>
          <h1 className="truncate text-[14px] font-medium tracking-tight">
            Process
          </h1>
          <span className="hidden items-center rounded-md border border-black/10 bg-black/[0.02] px-2 py-0.5 text-[11px] text-zinc-500 sm:inline-flex dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400">
            Brand identity · {phases.length} phases · Phase › Deliverable › Task
            › Subtask
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label className="relative hidden lg:block">
            <span className="sr-only">Filter tasks</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tasks..."
              className="w-40 rounded-lg border border-black/10 bg-zinc-50 py-1 pl-7 pr-2.5 text-[12px] outline-none transition-all focus:w-52 focus:border-zinc-400 dark:border-white/10 dark:bg-white/[0.03] dark:focus:border-zinc-500"
            />
          </label>

          <button
            type="button"
            onClick={toggleDefault}
            aria-pressed={isDefault}
            title="Toggle default template"
            className="flex items-center gap-1.5 rounded-[8px] border border-black/10 bg-white px-3 py-1 text-[12px] font-medium transition-colors hover:bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill={isDefault ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={
                isDefault
                  ? "text-[var(--brand,#FC3E1C)]"
                  : "text-zinc-400"
              }
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span>Default</span>
          </button>

          <button
            type="button"
            onClick={resetTemplate}
            title="Reset template to original"
            aria-label="Reset template to original"
            className="flex h-7 w-7 items-center justify-center rounded-[8px] text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-7 sm:px-8 lg:px-14">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start gap-6 pb-12 lg:flex-row">
          {/* Left column: phase pipeline */}
          <section className="w-full shrink-0 lg:w-[276px]">
            <div className="flex flex-col">
              {phases.map((p, idx) => {
                const selected = idx === selectedPhase;
                const itemCount = p.items.length;
                const taskCount = p.items.reduce(
                  (sum, item) => sum + item.tasks.length,
                  0,
                );
                return (
                  <Fragment key={p.id}>
                    <button
                      type="button"
                      onClick={() => selectPhase(idx)}
                      aria-current={selected ? "step" : undefined}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[12px] border px-4 py-3.5 text-left transition-colors ${
                        selected
                          ? "border-zinc-400 bg-zinc-50 shadow-sm dark:border-zinc-500 dark:bg-white/[0.07]"
                          : "border-black/10 hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:hover:border-white/20 dark:hover:bg-white/[0.03]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[12px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
                          {idx + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13.5px] font-semibold leading-tight">
                            {p.name}
                          </span>
                          <span className="mt-1 block text-[11.5px] text-zinc-500 dark:text-zinc-400">
                            {itemCount} {itemCount === 1 ? "item" : "items"},{" "}
                            {taskCount} {taskCount === 1 ? "task" : "tasks"}
                          </span>
                        </span>
                      </span>
                      <span className="ml-2 shrink-0 text-[11px] text-zinc-400 dark:text-zinc-500">
                        {p.length}
                      </span>
                    </button>

                    {idx < phases.length - 1 ? (
                      <div className="flex flex-col items-center py-0.5">
                        <span
                          aria-hidden="true"
                          className="h-[9px] w-px bg-black/10 dark:bg-white/10"
                        />
                        <button
                          type="button"
                          onClick={() => openAddPhaseModal(idx + 1)}
                          title="Insert phase here"
                          aria-label={`Insert phase after ${p.name}`}
                          className="flex h-5 w-5 items-center justify-center rounded-full border border-black/10 bg-white text-[11px] text-zinc-500 transition-colors hover:border-zinc-400 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900 dark:hover:border-zinc-500 dark:hover:text-zinc-100"
                        >
                          +
                        </button>
                        <span
                          aria-hidden="true"
                          className="h-[9px] w-px bg-black/10 dark:bg-white/10"
                        />
                      </div>
                    ) : null}
                  </Fragment>
                );
              })}

              {/* Connector into "+ Add a phase" */}
              <span
                aria-hidden="true"
                className="mx-auto h-[9px] w-px bg-black/10 dark:bg-white/10"
              />
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => openAddPhaseModal(null)}
                  title="Add a phase at the end"
                  aria-label="Add a phase at the end"
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-black/10 bg-white text-[11px] text-zinc-500 transition-colors hover:border-zinc-400 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900 dark:hover:border-zinc-500 dark:hover:text-zinc-100"
                >
                  +
                </button>
              </div>
              <span
                aria-hidden="true"
                className="mx-auto h-[9px] w-px bg-black/10 dark:bg-white/10"
              />

              <button
                type="button"
                onClick={() => openAddPhaseModal(null)}
                className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-dashed border-black/20 px-4 py-3.5 text-[13px] font-medium text-zinc-500 transition-colors hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-900 dark:border-white/20 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:bg-white/[0.03] dark:hover:text-zinc-100"
              >
                <span className="text-base leading-none">+</span>
                <span>Add a phase</span>
              </button>
            </div>

            {/* Template progress */}
            <div
              title="Complete every task in a phase to advance template readiness"
              className="mt-5 flex w-full items-center justify-between rounded-full border border-black/10 bg-zinc-50 px-3 py-2 text-[12px] dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                    completedPhases > 0
                      ? "border-emerald-500 bg-emerald-500/20"
                      : "border-dashed border-zinc-400 dark:border-zinc-600"
                  }`}
                />
                <span className="font-medium text-zinc-500 dark:text-zinc-400">
                  Getting started
                </span>
              </div>
              <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                {completedPhases} of {phases.length}
              </span>
            </div>
          </section>

          {/* Right column: selected phase detail */}
          <section className="flex min-h-[540px] w-full flex-1 flex-col overflow-hidden rounded-[14px] border border-black/10 bg-white shadow-xs dark:border-white/10 dark:bg-zinc-900/50">
            {/* Card header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-5 py-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[12px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  {selectedPhase + 1}
                </span>
                <h2 className="text-[15px] font-semibold tracking-tight">
                  {phase.name}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <div
                  role="group"
                  aria-label="Task scope"
                  className="flex items-center rounded-[8px] border border-black/10 bg-zinc-50 p-0.5 text-[11px] dark:border-white/10 dark:bg-black/30"
                >
                  <button
                    type="button"
                    onClick={() => setScope("item")}
                    aria-pressed={scope === "item"}
                    className={`${panelBtn} ${
                      scope === "item" ? panelBtnOn : panelBtnOff
                    }`}
                  >
                    By deliverable
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope("phase")}
                    aria-pressed={scope === "phase"}
                    className={`${panelBtn} ${
                      scope === "phase" ? panelBtnOn : panelBtnOff
                    }`}
                  >
                    All phase tasks
                  </button>
                </div>

                <button
                  type="button"
                  onClick={openLengthModal}
                  className="flex items-center gap-1.5 rounded-[8px] border border-dashed border-zinc-300 bg-zinc-50 px-3 py-1.5 text-[12px] text-zinc-500 transition-colors hover:border-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="text-zinc-400"
                  >
                    <path d="M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                  </svg>
                  <span>{phase.length || "Set length"}</span>
                </button>
              </div>
            </div>

            {/* Split body: deliverables and tasks */}
            <div className="grid flex-1 grid-cols-1 divide-y divide-black/10 md:grid-cols-12 md:divide-x md:divide-y-0 dark:divide-white/10">
              {/* Left sub-pane: deliverables */}
              <div className="flex flex-col md:col-span-5">
                <div className="flex items-center justify-between border-b border-black/10 px-5 py-2.5 dark:border-white/10">
                  <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                    Items
                  </span>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                    {phase.items.length}{" "}
                    {phase.items.length === 1 ? "deliverable" : "deliverables"}
                  </span>
                </div>

                <div className="flex-1 space-y-1 overflow-y-auto p-3">
                  {phase.items.map((item, ii) => {
                    const active = scope === "item" && ii === activeIdx;
                    const done =
                      item.tasks.length > 0 &&
                      item.tasks.every((t) => t.completed);
                    return (
                      <div
                        key={item.id}
                        className={`group flex items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-[13px] transition-colors ${
                          active
                            ? "bg-zinc-100 font-medium text-zinc-900 dark:bg-white/[0.08] dark:text-zinc-100"
                            : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => selectItem(ii)}
                          aria-current={active ? "true" : undefined}
                          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                        >
                          <span
                            className={`h-3.5 w-3.5 shrink-0 rounded-full border border-dashed ${
                              done
                                ? "border-emerald-500 bg-emerald-500/20"
                                : active
                                  ? "border-zinc-400 dark:border-zinc-400"
                                  : "border-zinc-300 dark:border-zinc-600"
                            }`}
                          />
                          <span className="truncate">{item.title}</span>
                        </button>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`text-[11px] text-zinc-400 dark:text-zinc-500 ${
                              active ? "group-hover:hidden" : ""
                            }`}
                          >
                            {item.tasks.length}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteItem(ii)}
                            title="Remove deliverable"
                            aria-label={`Remove ${item.title}`}
                            className={`rounded p-1 text-zinc-400 transition-opacity hover:bg-zinc-200 hover:text-zinc-900 focus-visible:opacity-100 dark:hover:bg-white/10 dark:hover:text-zinc-100 ${
                              active
                                ? "opacity-80 hover:opacity-100"
                                : "opacity-0 group-hover:opacity-80"
                            }`}
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="px-4 pb-4 pt-1">
                  {addItemOpen ? (
                    <form
                      onSubmit={submitNewItem}
                      className="mb-2 flex items-center gap-1.5"
                    >
                      <input
                        autoFocus
                        value={newItem}
                        onChange={(e) => setNewItem(e.target.value)}
                        placeholder="Deliverable title..."
                        aria-label="New deliverable title"
                        className={inlineInput}
                      />
                      <button type="submit" className={solidBtn}>
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddItemOpen(false);
                          setNewItem("");
                        }}
                        aria-label="Cancel adding deliverable"
                        className="px-2 py-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                      >
                        ×
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAddItemOpen(true)}
                      className="flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-left text-[13px] text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-100"
                    >
                      <span className="text-sm leading-none text-zinc-400">
                        +
                      </span>
                      <span>Add an item</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right sub-pane: tasks and subtasks */}
              <div className="flex flex-col md:col-span-7">
                <div className="flex items-center justify-between gap-3 border-b border-black/10 px-5 py-2.5 dark:border-white/10">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                      Tasks
                    </span>
                    <span className="max-w-[200px] truncate text-[11px] text-zinc-400 dark:text-zinc-500">
                      · {crumb}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] text-zinc-400 dark:text-zinc-500">
                    {rows.length} {rows.length === 1 ? "task" : "tasks"}
                  </span>
                </div>

                <div className="flex-1 space-y-1 overflow-y-auto p-3.5">
                  {rows.length === 0 ? (
                    <div className="py-10 text-center text-[12px] text-zinc-400 dark:text-zinc-500">
                      No tasks in this view. Click &ldquo;+ Add a task&rdquo;
                      below to create one.
                    </div>
                  ) : (
                    rows.map(({ item, iIdx, task, tIdx, showGroup }) => {
                      const role = task.assignee ? TEAM_ROLES[task.assignee] : null;
                      return (
                        <Fragment key={task.id}>
                          {showGroup ? (
                            <div className="flex items-center gap-1.5 px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                              <span className="h-2 w-2 rounded-full border border-dashed border-zinc-400 dark:border-zinc-500" />
                              <span>{item.title}</span>
                            </div>
                          ) : null}

                          <div className="rounded-[8px]">
                            <div className="group flex items-center justify-between gap-3 rounded-[8px] px-2 py-2 hover:bg-zinc-50 dark:hover:bg-white/[0.04]">
                              <div className="flex min-w-0 items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => toggleTask(iIdx, tIdx)}
                                  title={
                                    task.completed
                                      ? "Mark as not done"
                                      : "Mark as done"
                                  }
                                  aria-label={`${task.completed ? "Mark as not done" : "Mark as done"}: ${task.title}`}
                                  aria-pressed={task.completed}
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                    task.completed
                                      ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                                      : "border-zinc-400 bg-transparent hover:border-zinc-600 dark:border-zinc-500 dark:hover:border-zinc-300"
                                  }`}
                                >
                                  {task.completed ? (
                                    <svg
                                      width="10"
                                      height="10"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="3"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                  ) : null}
                                </button>
                                <span
                                  className={`min-w-0 break-words text-[13px] leading-snug ${
                                    task.completed
                                      ? "text-zinc-400 line-through dark:text-zinc-500"
                                      : "font-medium"
                                  }`}
                                >
                                  {task.title}
                                </span>
                              </div>

                              <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => addSubtask(iIdx, tIdx)}
                                  title="Add subtask"
                                  className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 opacity-0 transition-opacity hover:bg-zinc-200 hover:text-zinc-900 focus-visible:opacity-100 group-hover:opacity-100 dark:bg-white/10 dark:text-zinc-400 dark:hover:bg-white/15 dark:hover:text-zinc-100"
                                >
                                  + Subtask
                                </button>
                                <button
                                  type="button"
                                  onClick={() => cycleAssignee(iIdx, tIdx)}
                                  title={
                                    role
                                      ? `Assigned: ${role.label} (click to change)`
                                      : "Assign role"
                                  }
                                  aria-label={
                                    role
                                      ? `Assigned to ${role.label}. Change assignee`
                                      : "Assign role"
                                  }
                                  className={
                                    role
                                      ? `flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold ${role.tone}`
                                      : "flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-zinc-300 text-zinc-400 transition-colors hover:border-zinc-500 hover:text-zinc-600 dark:border-zinc-700 dark:hover:border-zinc-400"
                                  }
                                >
                                  {role ? (
                                    role.initials
                                  ) : (
                                    <svg
                                      width="12"
                                      height="12"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      aria-hidden="true"
                                    >
                                      <circle cx="12" cy="8" r="3.5" />
                                      <path d="M5.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6" />
                                    </svg>
                                  )}
                                </button>
                              </div>
                            </div>

                            {task.subtasks.length > 0 ? (
                              <div className="space-y-1 pb-1.5 pl-7 pr-2">
                                {task.subtasks.map((sub, sIdx) => (
                                  <button
                                    type="button"
                                    key={sub.id}
                                    onClick={() =>
                                      toggleSubtask(iIdx, tIdx, sIdx)
                                    }
                                    aria-pressed={sub.completed}
                                    className="group/sub flex w-full items-center gap-2.5 rounded-[6px] px-2 py-1 text-left text-[12.5px] hover:bg-zinc-50 dark:hover:bg-white/[0.04]"
                                  >
                                    <span
                                      className="select-none text-[13px] leading-none text-zinc-400 dark:text-zinc-500"
                                      aria-hidden="true"
                                    >
                                      ↳
                                    </span>
                                    <span
                                      className={
                                        sub.completed
                                          ? "text-zinc-400 line-through dark:text-zinc-500"
                                          : "text-zinc-600 transition-colors group-hover/sub:text-zinc-900 dark:text-zinc-400 dark:group-hover/sub:text-zinc-100"
                                      }
                                    >
                                      {sub.title}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </Fragment>
                      );
                    })
                  )}
                </div>

                <div className="px-5 pb-4 pt-1">
                  {addTaskOpen ? (
                    <form
                      onSubmit={submitNewTask}
                      className="mb-2 flex items-center gap-1.5"
                    >
                      <input
                        autoFocus
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        placeholder="New task title..."
                        aria-label="New task title"
                        className={inlineInput}
                      />
                      <button type="submit" className={solidBtn}>
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddTaskOpen(false);
                          setNewTask("");
                        }}
                        aria-label="Cancel adding task"
                        className="px-2 py-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                      >
                        ×
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAddTaskOpen(true)}
                      className="flex w-full items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left text-[13px] text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.04] dark:hover:text-zinc-100"
                    >
                      <span className="text-sm leading-none text-zinc-400">
                        +
                      </span>
                      <span>Add a task</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Modal: set phase duration */}
      {lengthOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setLengthOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Set phase duration"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[14px] border border-black/10 bg-white p-5 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[14px] font-semibold">Set Phase Duration</h3>
              <button
                type="button"
                onClick={() => setLengthOpen(false)}
                aria-label="Close"
                className="text-lg leading-none text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                ×
              </button>
            </div>
            <p className="mb-3 text-[12px] text-zinc-500 dark:text-zinc-400">
              Specify the estimated timeline for{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {phase.name}
              </span>
              .
            </p>
            <form onSubmit={saveLength} className="space-y-3">
              <input
                autoFocus
                required
                value={lengthInput}
                onChange={(e) => setLengthInput(e.target.value)}
                placeholder="e.g., 1–2 weeks"
                aria-label="Phase length"
                className={modalInput}
              />
              <div className="flex flex-wrap gap-1.5">
                {LENGTH_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setLengthInput(preset)}
                    className="rounded-md bg-zinc-100 px-2.5 py-1 text-[11px] text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900 dark:bg-white/10 dark:text-zinc-400 dark:hover:bg-white/15 dark:hover:text-zinc-100"
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <div className="flex justify-end gap-2 border-t border-black/10 pt-2 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setLengthOpen(false)}
                  className="rounded-[8px] bg-zinc-100 px-3 py-1.5 text-[12px] text-zinc-600 hover:text-zinc-900 dark:bg-white/10 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-[8px] bg-zinc-900 px-3.5 py-1.5 text-[12px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Save length
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Modal: add new phase */}
      {addPhaseOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setAddPhaseOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add new phase"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[14px] border border-black/10 bg-white p-5 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[14px] font-semibold">Add New Phase</h3>
              <button
                type="button"
                onClick={() => setAddPhaseOpen(false)}
                aria-label="Close"
                className="text-lg leading-none text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                ×
              </button>
            </div>
            <form onSubmit={submitNewPhase} className="space-y-3">
              <div>
                <label
                  htmlFor="new-phase-name"
                  className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
                >
                  Phase Name
                </label>
                <input
                  id="new-phase-name"
                  autoFocus
                  required
                  value={newPhaseName}
                  onChange={(e) => setNewPhaseName(e.target.value)}
                  placeholder="e.g., Launch & Activation"
                  className={modalInput}
                />
              </div>
              <div>
                <label
                  htmlFor="new-phase-length"
                  className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
                >
                  Estimated Length
                </label>
                <input
                  id="new-phase-length"
                  value={newPhaseLength}
                  onChange={(e) => setNewPhaseLength(e.target.value)}
                  placeholder="e.g., 1 week"
                  className={modalInput}
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-black/10 pt-2 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setAddPhaseOpen(false)}
                  className="rounded-[8px] bg-zinc-100 px-3 py-1.5 text-[12px] text-zinc-600 hover:text-zinc-900 dark:bg-white/10 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-[8px] bg-zinc-900 px-3.5 py-1.5 text-[12px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Add phase
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Toast */}
      <div
        aria-live="polite"
        className={`pointer-events-none fixed bottom-4 right-4 z-50 transition-all duration-150 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        <div className="flex items-center gap-2 rounded-[10px] border border-black/10 bg-zinc-900 px-3.5 py-2 text-[12px] font-medium text-white shadow-xl dark:border-white/15 dark:bg-zinc-100 dark:text-zinc-900">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand,#FC3E1C)]" />
          <span>{toast ?? ""}</span>
        </div>
      </div>
    </div>
  );
}
