"use client";

import { useEffect, useState, type DragEvent as ReactDragEvent } from "react";
import type { TaskStatus } from "@prisma/client";
import { moveTask } from "@/app/(studio)/tasks/actions";
import { setWorkspace } from "@/app/(studio)/workspace-actions";
import { colorFor, initials } from "@/lib/ui";

export type BoardTask = {
  id: string;
  title: string;
  status: TaskStatus;
  projectName: string;
  clientName: string;
  assigneeId: string | null;
  assigneeName: string | null;
  dueLabel: string | null;
  dueTone: "urgent" | "overdue" | "normal" | null;
  createdLabel: string;
};

type ClientLite = { id: string; name: string };

const COLUMNS: {
  status: TaskStatus;
  label: string;
  dot: string;
  bar: string;
  head: string;
}[] = [
  {
    status: "TODO",
    label: "To do",
    dot: "bg-zinc-400",
    bar: "bg-zinc-400",
    head: "text-zinc-600 dark:text-zinc-300",
  },
  {
    status: "DOING",
    label: "Doing",
    dot: "bg-sky-500",
    bar: "bg-sky-500",
    head: "text-sky-600 dark:text-sky-400",
  },
  {
    status: "DONE",
    label: "Done",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    head: "text-emerald-600 dark:text-emerald-400",
  },
];

export function TaskBoard({
  tasks,
  clients,
  activeClientId,
  currentUserId,
  currentUserName,
}: {
  tasks: BoardTask[];
  clients: ClientLite[];
  activeClientId: string | null;
  currentUserId: string;
  currentUserName: string;
}) {
  const [items, setItems] = useState(tasks);
  useEffect(() => setItems(tasks), [tasks]);

  const [mine, setMine] = useState(false);
  const [q, setQ] = useState("");
  const [compact, setCompact] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<TaskStatus | null>(null);

  function updateStatus(id: string, status: TaskStatus) {
    const prev = items;
    const task = prev.find((t) => t.id === id);
    if (!task || task.status === status) return;
    setItems(prev.map((t) => (t.id === id ? { ...t, status } : t)));
    moveTask(id, status).catch(() => setItems(prev));
  }

  function handleDrop(e: ReactDragEvent, status: TaskStatus) {
    e.preventDefault();
    const id = dragId || e.dataTransfer.getData("text/plain");
    setDragId(null);
    setOverCol(null);
    if (id) updateStatus(id, status);
  }

  const needle = q.trim().toLowerCase();
  const visible = items.filter(
    (t) =>
      (!mine || t.assigneeId === currentUserId) &&
      (needle === "" || t.title.toLowerCase().includes(needle)),
  );
  const byStatus: Record<TaskStatus, BoardTask[]> = {
    TODO: [],
    DOING: [],
    DONE: [],
  };
  for (const t of visible) byStatus[t.status].push(t);

  return (
    <>
      {/* Tier 2: filters */}
      <div className="flex flex-wrap items-center gap-2 border-b border-black/10 dark:border-white/10 px-6 py-3">
        <button
          type="button"
          onClick={() => setMine((v) => !v)}
          aria-pressed={mine}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-medium transition-colors ${
            mine
              ? "border-[var(--brand,#FC3E1C)] bg-[var(--brand,#FC3E1C)]/10 text-[var(--brand,#FC3E1C)]"
              : "border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
          }`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-200 dark:bg-zinc-700 text-[9px] font-semibold text-zinc-700 dark:text-zinc-200">
            {initials(currentUserName)}
          </span>
          Mine
        </button>

        <span className="mx-1 h-4 w-px bg-black/10 dark:bg-white/10" />

        <form action={setWorkspace}>
          <input type="hidden" name="clientId" value="" />
          <button
            type="submit"
            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
              activeClientId === null
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                : "border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            All clients
          </button>
        </form>
        {clients.map((c) => {
          const active = activeClientId === c.id;
          return (
            <form action={setWorkspace} key={c.id}>
              <input type="hidden" name="clientId" value={c.id} />
              <button
                type="submit"
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                    : "border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: colorFor(c.name) }}
                />
                {c.name}
              </button>
            </form>
          );
        })}

        <div className="ml-auto flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Search tasks</span>
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search tasks"
              className="w-44 rounded-lg border border-black/10 dark:border-white/10 bg-transparent py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-zinc-400"
            />
          </label>
          <div className="flex rounded-lg border border-black/10 dark:border-white/10 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setCompact(false)}
              aria-pressed={!compact}
              className={`rounded-md px-2 py-1 ${
                !compact ? "bg-black/10 dark:bg-white/15 font-medium" : "text-zinc-500"
              }`}
            >
              Comfortable
            </button>
            <button
              type="button"
              onClick={() => setCompact(true)}
              aria-pressed={compact}
              className={`rounded-md px-2 py-1 ${
                compact ? "bg-black/10 dark:bg-white/15 font-medium" : "text-zinc-500"
              }`}
            >
              Compact
            </button>
          </div>
        </div>
      </div>

      {/* Tier 3: Kanban canvas */}
      <div className="flex-1 overflow-x-auto px-6 py-5">
        <div className="grid min-w-[720px] grid-cols-3 items-start gap-3">
          {COLUMNS.map((col) => {
            const list = byStatus[col.status];
            const isOver = overCol === col.status && dragId !== null;
            return (
              <section
                key={col.status}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (overCol !== col.status) setOverCol(col.status);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setOverCol((v) => (v === col.status ? null : v));
                  }
                }}
                onDrop={(e) => handleDrop(e, col.status)}
                className={`rounded-2xl border p-2 transition-colors ${
                  isOver
                    ? "border-[var(--brand,#FC3E1C)]/60 bg-[var(--brand,#FC3E1C)]/[0.04]"
                    : "border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02]"
                }`}
              >
                <header className="flex items-center gap-2 px-2 py-2">
                  <span className={`h-3 w-[3px] rounded-full ${col.bar}`} />
                  <h2 className={`text-sm font-medium ${col.head}`}>
                    {col.label}
                  </h2>
                  <span
                    className={`rounded-full px-1.5 text-[11px] font-medium ${col.dot} text-white`}
                  >
                    {list.length}
                  </span>
                  <span className="ml-auto text-[11px] text-zinc-500">
                    Drag cards to move
                  </span>
                </header>

                <div className="space-y-2">
                  {list.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-black/10 dark:border-white/10 px-3 py-6 text-center text-xs text-zinc-500">
                      {needle || mine ? "No matching tasks" : "Drop a task here"}
                    </p>
                  ) : (
                    list.map((t) => {
                      const done = t.status === "DONE";
                      const dueClass =
                        t.dueTone === "urgent"
                          ? "text-amber-500"
                          : t.dueTone === "overdue" && !done
                            ? "text-rose-400"
                            : "text-zinc-500";
                      return (
                        <article
                          key={t.id}
                          draggable
                          onDragStart={(e) => {
                            setDragId(t.id);
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData("text/plain", t.id);
                          }}
                          onDragEnd={() => {
                            setDragId(null);
                            setOverCol(null);
                          }}
                          className={`cursor-grab active:cursor-grabbing rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 ${
                            compact ? "p-2.5" : "p-3"
                          } ${dragId === t.id ? "opacity-50" : ""}`}
                        >
                          <div className="flex items-start gap-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateStatus(t.id, done ? "TODO" : "DONE")
                              }
                              aria-label={
                                done ? "Mark as to do" : "Mark as done"
                              }
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] leading-none ${
                                done
                                  ? "border-transparent bg-[var(--brand,#FC3E1C)] text-white"
                                  : "border-black/25 dark:border-white/25 hover:border-zinc-400"
                              }`}
                            >
                              {done ? "✓" : ""}
                            </button>
                            <div
                              className={`min-w-0 flex-1 text-sm font-medium leading-snug ${
                                done
                                  ? "text-zinc-500 line-through decoration-zinc-500/60"
                                  : ""
                              }`}
                            >
                              {t.title}
                            </div>
                            {t.assigneeName ? (
                              <span
                                title={t.assigneeName}
                                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-200 dark:bg-zinc-700 text-[9px] font-semibold text-zinc-700 dark:text-zinc-200"
                              >
                                {initials(t.assigneeName)}
                              </span>
                            ) : null}
                          </div>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-1.5 text-xs text-zinc-500">
                              <span
                                className="h-3.5 w-3.5 shrink-0 rounded-[4px]"
                                style={{ backgroundColor: colorFor(t.clientName) }}
                              />
                              <span className="truncate">{t.projectName}</span>
                            </span>
                            {t.dueLabel ? (
                              <span
                                className={`flex shrink-0 items-center gap-1 text-xs ${dueClass}`}
                              >
                                <svg
                                  width="12"
                                  height="12"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  <rect x="3" y="4" width="18" height="18" rx="2" />
                                  <path d="M16 2v4M8 2v4M3 10h18" />
                                </svg>
                                {t.dueLabel}
                              </span>
                            ) : null}
                          </div>
                          {!compact ? (
                            <div className="mt-3 border-t border-black/5 dark:border-white/5 pt-2 text-[11px] text-zinc-500">
                              Created {t.createdLabel}
                            </div>
                          ) : null}
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
