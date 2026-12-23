"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";

type ProjectCard = {
  id: string;
  name: string;
  clientId: string;
  clientName: string;
  clientColor: string;
  clientTextColor: string;
  clientGlyph: string | null;
  templateName: string;
  status: string;
  timeline: string;
  team: string[];
  assignedToMe: boolean;
  phasesCount: number;
  pct: number;
  done: number;
  total: number;
};
type ClientOption = { id: string; name: string };

const STATUS_STYLES: Record<string, string> = {
  Active: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  "In Review": "bg-amber-500/15 text-amber-300 border-amber-500/30",
  "On Hold": "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  Completed: "bg-sky-500/15 text-sky-300 border-sky-500/30",
};

export function ProjectsOverview({
  projects,
  clients,
}: {
  projects: ProjectCard[];
  clients: ClientOption[];
}) {
  const router = useRouter();
  const { openSettings, openNewProject } = useUi();
  const [mineOnly, setMineOnly] = useState(false);
  const [roomFilter, setRoomFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (mineOnly && !p.assignedToMe) return false;
      if (roomFilter && p.clientId !== roomFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.clientName.toLowerCase().includes(q) &&
        !p.templateName.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [projects, mineOnly, roomFilter, statusFilter, search]);

  function cycleRoom() {
    const idx = clients.findIndex((c) => c.id === roomFilter);
    setRoomFilter(roomFilter && idx === clients.length - 1 ? null : clients[idx + 1]?.id ?? null);
  }

  const roomLabel = clients.find((c) => c.id === roomFilter)?.name ?? "All rooms";

  return (
    <section className="flex-1 flex flex-col overflow-hidden bg-canvas">
      <div className="flex-1 flex flex-col overflow-hidden dotted-bg">
        <div className="px-4 sm:px-7 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setMineOnly((v) => !v)}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] border text-[12.5px] transition-colors ${
                mineOnly
                  ? "bg-white text-canvas border-white font-semibold"
                  : "bg-[#16161A] border-hairlineLight hover:border-[#3A3A44] text-white font-medium"
              }`}
            >
              <span className="w-4 h-4 rounded-full avatar-striped shrink-0" />
              <span>Mine</span>
            </button>
            <button
              onClick={cycleRoom}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-[#16161A] border border-hairlineLight hover:border-[#3A3A44] text-[12px] text-textSecondary hover:text-white transition-colors"
            >
              <span>{roomLabel}</span>
            </button>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              aria-label="Status filter"
              className="w-auto bg-[#16161A] border border-hairlineLight hover:border-[#3A3A44] rounded-[8px] px-2.5 py-1.5 text-[12px] text-textSecondary hover:text-white"
              options={[
                { value: "all", label: "All statuses" },
                ...["Active", "In Review", "On Hold", "Completed"].map((s) => ({ value: s, label: s })),
              ]}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-40 bg-[#121216] border border-hairlineLight rounded-[8px] px-2.5 py-1.5 text-[12px] text-white outline-none"
            />
            <button
              onClick={() => openSettings("processes")}
              title="Manage process templates"
              className="px-3 py-1.5 rounded-[8px] bg-surface border border-hairline hover:border-hairlineLight text-[12px] text-textSecondary hover:text-white transition-colors"
            >
              Templates
            </button>
            <button
              onClick={() => openNewProject(roomFilter ?? undefined)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] bg-white hover:bg-zinc-100 text-canvas text-[12.5px] font-semibold transition-colors"
            >
              + New project
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-7 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-w-[1400px]">
            {filtered.length === 0 ? (
              <div className="col-span-full py-12 text-center text-[13px] text-textSecondary bg-sidebar border border-hairline rounded-[12px]">
                No projects match your filters. Create a new project or reset filters.
              </div>
            ) : (
              filtered.map((proj) => {
                const statusCls = STATUS_STYLES[proj.status] ?? STATUS_STYLES.Active;
                return (
                  <button
                    key={proj.id}
                    onClick={() => router.push(`/process/${proj.id}`)}
                    className="group p-5 rounded-[14px] bg-[#141418] hover:bg-[#19191F] border border-hairline hover:border-hairlineLight cursor-pointer transition-all flex flex-col gap-4 text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-5 h-5 rounded-[5px] text-[10px] font-black flex items-center justify-center shrink-0"
                          style={{ backgroundColor: proj.clientColor, color: proj.clientTextColor }}
                        >
                          {proj.clientGlyph || proj.clientName[0]}
                        </span>
                        <span className="text-[12px] text-textSecondary truncate">{proj.clientName}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusCls} shrink-0`}
                      >
                        {proj.status}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[15px] font-semibold text-white leading-snug">
                        {proj.name}
                      </h3>
                      <div className="text-[11.5px] text-textMuted mt-1">
                        {proj.templateName} · {proj.phasesCount} phases
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="text-textSecondary">Progress</span>
                        <span className="text-white font-medium">
                          {proj.pct}%{" "}
                          <span className="text-textMuted font-normal">
                            ({proj.done}/{proj.total})
                          </span>
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#222229] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${proj.pct}%`,
                            backgroundColor: proj.pct === 100 ? "#34D399" : "#B4F000",
                          }}
                        />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-hairline flex items-center justify-between">
                      <div className="flex items-center">
                        {proj.team.slice(0, 3).map((member, i) => (
                          <span
                            key={`${member}-${i}`}
                            title={member}
                            className={`w-6 h-6 rounded-full border-2 border-[#141418] text-[9.5px] font-bold flex items-center justify-center ${
                              i === 0
                                ? "avatar-striped"
                                : i === 1
                                  ? "bg-sky-500/80 text-white"
                                  : "bg-amber-500/80 text-zinc-950"
                            } ${i > 0 ? "-ml-2" : ""}`}
                          >
                            {i === 0 ? "" : member[0]}
                          </span>
                        ))}
                      </div>
                      <span className="text-[11.5px] text-textSecondary">{proj.timeline}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
