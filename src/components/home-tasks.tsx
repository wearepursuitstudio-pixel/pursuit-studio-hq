"use client";

import { useState } from "react";
import { moveTask } from "@/app/(studio)/tasks/actions";

export type HomeTaskGroup = {
  label: string;
  tasks: { id: string; title: string; clientName: string }[];
};

export function HomeTasks({ groups }: { groups: HomeTaskGroup[] }) {
  const [done, setDone] = useState<Set<string>>(() => new Set());

  function complete(id: string) {
    setDone((prev) => new Set(prev).add(id));
    moveTask(id, "DONE").catch(() => {
      setDone((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    });
  }

  if (groups.length === 0) {
    return <p className="py-1 text-[12.5px] text-zinc-500">No open tasks.</p>;
  }

  return (
    <div className="space-y-2.5">
      {groups.map((group) => (
        <div key={group.label}>
          <div className="mb-2 flex items-center gap-2 text-[11.5px] text-zinc-500">
            <span>{group.label}</span>
            <span className="text-zinc-400 dark:text-zinc-600">
              {group.tasks.length}
            </span>
          </div>
          <div className="space-y-2">
            {group.tasks.map((t) => {
              const isDone = done.has(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={isDone}
                  onClick={() => complete(t.id)}
                  title={isDone ? "Marked as done" : "Mark as done"}
                  className="flex w-full items-center justify-between gap-3 rounded-[10px] border border-black/[0.06] bg-white px-3.5 py-2.5 text-left transition-colors hover:bg-zinc-100 dark:border-white/[0.07] dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                >
                  <div className="min-w-0">
                    <div
                      className={`truncate text-[12.5px] font-medium ${
                        isDone
                          ? "text-zinc-400 line-through dark:text-zinc-500"
                          : ""
                      }`}
                    >
                      {t.title}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-zinc-500">
                      {t.clientName}
                    </div>
                  </div>
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                      isDone
                        ? "border-transparent bg-[var(--brand,#FC3E1C)] text-white"
                        : "border-zinc-300 dark:border-zinc-600"
                    }`}
                  >
                    {isDone ? "✓" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
