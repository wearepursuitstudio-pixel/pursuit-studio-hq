"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createKanbanTask, cycleKanbanTask } from "@/app/(studio)/tasks/actions";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";

type TaskRow = {
  id: string;
  title: string;
  status: string;
  clientId: string | null;
  clientName: string;
  due: string;
  dueUrgent: boolean;
  mine: boolean;
  created: string;
};
type ClientOption = { id: string; name: string };

const COLUMNS = [
  { key: "todo", label: "To do", bar: "bg-amber-400" },
  { key: "doing", label: "Doing", bar: "bg-sky-400" },
  { key: "done", label: "Done", bar: "bg-emerald-400" },
];

export function TasksBoard({
  tasks,
  clients,
}: {
  tasks: TaskRow[];
  clients: ClientOption[];
}) {
  const router = useRouter();
  const { toast } = useUi();
  const [mineOnly, setMineOnly] = useState(false);
  const [clientFilter, setClientFilter] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [compact, setCompact] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newStatus, setNewStatus] = useState("todo");
  const [newClient, setNewClient] = useState("");
  const [newDue, setNewDue] = useState("Today");
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter(
      (t) =>
        (!mineOnly || t.mine) &&
        (!clientFilter || t.clientId === clientFilter) &&
        (!q || t.title.toLowerCase().includes(q)),
    );
  }, [tasks, mineOnly, clientFilter, search]);

  function cycleClient() {
    const idx = clients.findIndex((c) => c.id === clientFilter);
    const next = clients[(idx + 1) % clients.length];
    setClientFilter(clientFilter && idx === clients.length - 1 ? null : next?.id ?? null);
  }

  async function move(task: TaskRow) {
    const next = task.status === "todo" ? "doing" : task.status === "doing" ? "done" : "todo";
    await cycleKanbanTask(task.id);
    toast(`Moved to ${next === "todo" ? "To do" : next === "doing" ? "Doing" : "Done"}`);
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || busy) return;
    setBusy(true);
    const res = await createKanbanTask({
      title: newTitle,
      status: newStatus,
      clientId: newClient || null,
      due: newDue,
    });
    setBusy(false);
    if (!res.ok) {
      toast("Could not create task");
      return;
    }
    setNewOpen(false);
    setNewTitle("");
    toast("Task created");
    router.refresh();
  }

  const filterName = clients.find((c) => c.id === clientFilter)?.name;

  return (
    <section className="flex-1 flex flex-col overflow-hidden bg-canvas dotted-bg">
      <div className="px-4 sm:px-7 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMineOnly((v) => !v)}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] border text-[12.5px] font-medium transition-colors ${
              mineOnly
                ? "bg-white text-canvas border-white font-semibold"
                : "bg-[#16161A] border-hairlineLight hover:border-[#3A3A44] text-white"
            }`}
          >
            <span className="w-4 h-4 rounded-full avatar-striped shrink-0" />
            <span>Mine</span>
          </button>
          {clientFilter ? (
            <button
              onClick={() => setClientFilter(null)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-[#16161A] border border-hairlineLight text-[12px] text-textSecondary hover:text-white"
            >
              <span>{filterName ?? "All clients"}</span>
              <span className="text-[10px]">&times;</span>
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {searchOpen ? (
            <div className="flex items-center bg-[#121216] border border-hairlineLight rounded-[8px] px-2.5 py-1">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-36 bg-transparent text-[12px] text-white outline-none"
              />
            </div>
          ) : null}
          <button
            onClick={() => setSearchOpen((v) => !v)}
            title="Search tasks"
            className="w-8 h-8 rounded-[8px] bg-[#141418] border border-hairline hover:border-hairlineLight text-textSecondary hover:text-white flex items-center justify-center transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </button>
          <button
            onClick={cycleClient}
            title="Filter by client"
            className="w-8 h-8 rounded-[8px] bg-[#141418] border border-hairline hover:border-hairlineLight text-textSecondary hover:text-white flex items-center justify-center transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24">
              <path d="M3 6h18M7 12h10M11 18h2" />
            </svg>
          </button>
          <button
            onClick={() => setCompact((v) => !v)}
            title="Toggle compact cards"
            className={`w-8 h-8 rounded-[8px] border flex items-center justify-center transition-colors ${
              compact
                ? "bg-activePill border-hairlineLight text-white"
                : "bg-[#141418] border-hairline hover:border-hairlineLight text-textSecondary hover:text-white"
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24">
              <rect x="3" y="4" width="7" height="16" rx="1" />
              <rect x="14" y="4" width="7" height="10" rx="1" />
            </svg>
          </button>
          <button
            onClick={() => setNewOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] bg-white hover:bg-zinc-100 text-canvas text-[12.5px] font-semibold transition-colors"
          >
            <span>+ New task</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-4 sm:px-7 pb-6">
        <div className="min-w-[860px] grid grid-cols-3 gap-4 items-start">
          {COLUMNS.map((c) => {
            const items = filtered.filter((t) => t.status === c.key);
            return (
              <div
                key={c.key}
                className="bg-[#111115] border border-hairline rounded-[12px] p-3 min-h-[220px]"
              >
                <div className="flex items-center justify-between px-1 mb-3">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
                    <span className={`w-[2.5px] h-3.5 rounded-full ${c.bar}`} />
                    <span>{c.label}</span>
                    <span className="text-[12px] font-normal text-textMuted">{items.length}</span>
                  </div>
                </div>
                <div className={compact ? "space-y-1.5" : "space-y-2.5"}>
                  {items.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => move(t)}
                      title="Click to move to the next column"
                      className={`w-full text-left bg-[#16161B] border border-hairline rounded-[10px] transition-colors hover:border-hairlineLight ${
                        compact ? "p-2.5" : "p-3.5"
                      }`}
                    >
                      <div className={`${compact ? "text-[12px]" : "text-[13px]"} font-medium text-white`}>
                        {t.title}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11.5px] text-textSecondary">
                        <span>{t.clientName}</span>
                        <span className={t.dueUrgent ? "text-amber-400" : ""}>{t.due}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {newOpen ? (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#151519] border border-hairlineLight rounded-[14px] w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-semibold text-white">New Task</h3>
              <button
                onClick={() => setNewOpen(false)}
                className="text-textSecondary hover:text-white text-lg"
              >
                &times;
              </button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Task title"
                className="w-full bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[13px] text-white outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <Select
                  value={newStatus}
                  onChange={setNewStatus}
                  aria-label="Status"
                  options={COLUMNS.map((c) => ({ value: c.key, label: c.label }))}
                />
                <Select
                  value={newClient}
                  onChange={setNewClient}
                  aria-label="Client"
                  options={[
                    { value: "", label: "No client" },
                    ...clients.map((c) => ({ value: c.id, label: c.name })),
                  ]}
                />
              </div>
              <input
                type="text"
                value={newDue}
                onChange={(e) => setNewDue(e.target.value)}
                placeholder="Due (e.g. Today, Wed)"
                className="w-full bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[12.5px] text-white outline-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewOpen(false)}
                  className="px-3 py-1.5 rounded-[8px] bg-surface text-[12px] text-textSecondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold disabled:opacity-60"
                >
                  Create task
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}
