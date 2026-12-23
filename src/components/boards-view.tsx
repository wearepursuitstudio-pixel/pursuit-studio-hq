"use client";

import { useState } from "react";
import { useUi } from "@/components/ui-context";

type BoardRow = { id: string; title: string; type: string; description: string };

export function BoardsView({ boards }: { boards: BoardRow[] }) {
  const { toast } = useUi();
  const [filter, setFilter] = useState<"all" | "moodboard" | "wireframe">("all");
  const filtered = boards.filter((b) => filter === "all" || b.type === filter);

  return (
    <section className="flex-1 flex flex-col overflow-y-auto bg-canvas dotted-bg px-4 sm:px-8 py-6">
      <div className="max-w-[1280px] mx-auto space-y-6 pb-8 w-full">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-semibold text-white">Boards &amp; Moodboards</h2>
            <p className="text-[12.5px] text-textSecondary mt-0.5">
              Visual references, campaign decks, and wireframes
            </p>
          </div>
          <div className="flex items-center bg-sidebar border border-hairline rounded-[8px] p-0.5 text-[12px]">
            {(
              [
                ["all", "All"],
                ["moodboard", "Moodboards"],
                ["wireframe", "Wireframes"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3 py-1 rounded-[6px] ${
                  filter === key ? "bg-activePill text-white" : "text-textSecondary hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filtered.map((b) => (
            <button
              key={b.id}
              onClick={() => toast(b.title)}
              className="p-5 rounded-[12px] bg-[#141418] border border-hairline hover:border-hairlineLight text-left space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-white">{b.title}</span>
                <span className="px-2 py-0.5 rounded-full bg-activePill text-[10.5px] text-textSecondary capitalize shrink-0">
                  {b.type}
                </span>
              </div>
              {b.description ? (
                <div className="text-[11.5px] text-textSecondary">{b.description}</div>
              ) : null}
            </button>
          ))}
          {filtered.length === 0 ? (
            <div className="col-span-full py-8 text-center text-[13px] text-textSecondary">
              No boards in this filter.
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
