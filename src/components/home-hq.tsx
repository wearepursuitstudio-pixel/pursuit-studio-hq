"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { selectClient } from "@/app/(studio)/actions";
import { reviewClientRequest } from "@/app/(studio)/home/actions";
import { useUi } from "@/components/ui-context";

type HomeTask = { id: string; title: string; clientName: string };
type HomeEvent = { id: string; title: string; timeText: string };
type HomeRequest = {
  id: string;
  title: string;
  clientName: string;
  priority: string;
  created: string;
  status: string;
};
type HomeClient = { id: string; name: string; process: string };

export function HomeHq({
  kpis,
  tasks,
  events,
  requests,
  clients,
}: {
  kpis: { clients: number; openProjects: number; waiting: number; unpaid: number };
  tasks: HomeTask[];
  events: HomeEvent[];
  requests: HomeRequest[];
  clients: HomeClient[];
}) {
  const router = useRouter();
  const { toast, openNewRoom } = useUi();
  const [showLive, setShowLive] = useState(true);

  const pending = requests.filter((r) => r.status === "Pending");
  const totalClients = showLive ? kpis.clients : 0;
  const totalProjects = showLive ? kpis.openProjects : 0;
  const waiting = showLive ? kpis.waiting : 0;
  const unpaid = showLive ? kpis.unpaid : 0;

  async function review(id: string, decision: "Approved" | "Rejected") {
    await reviewClientRequest(id, decision);
    toast(decision === "Approved" ? "Approved → added to Kanban To do" : "Request rejected");
    router.refresh();
  }

  return (
    <section className="flex-1 flex flex-col overflow-y-auto bg-canvas dotted-bg px-4 sm:px-8 py-6">
      <div className="max-w-[1360px] mx-auto space-y-5 pb-8 w-full">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[12px] text-textSecondary mb-1">Monday 21 December 2026</div>
            <h2 className="text-[22px] sm:text-[24px] font-semibold text-white">
              Welcome to your HQ, <span>Nonstop</span>
            </h2>
          </div>
          <button
            onClick={() => setShowLive((v) => !v)}
            className="px-3 py-1.5 rounded-[8px] bg-surface border border-hairline hover:border-hairlineLight text-[12px] text-textSecondary hover:text-white transition-colors"
          >
            <span>{showLive ? "Showing active studio data" : "Preview active studio data"}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-[12px] bg-sidebar border border-hairline">
            <div className="text-[11.5px] text-textSecondary">Active clients</div>
            <div className="text-[24px] font-semibold text-white mt-1">{totalClients}</div>
          </div>
          <div className="p-4 rounded-[12px] bg-sidebar border border-hairline">
            <div className="text-[11.5px] text-textSecondary">Open sprints</div>
            <div className="text-[24px] font-semibold text-white mt-1">{totalProjects}</div>
          </div>
          <div className="p-4 rounded-[12px] bg-sidebar border border-hairline">
            <div className="text-[11.5px] text-textSecondary">Waiting on review</div>
            <div className="text-[24px] font-semibold text-white mt-1">{waiting}</div>
          </div>
          <div className="p-4 rounded-[12px] bg-sidebar border border-hairline">
            <div className="text-[11.5px] text-textSecondary">Unpaid retainers</div>
            <div className="text-[24px] font-semibold text-white mt-1">£{unpaid.toLocaleString()}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-5 rounded-[12px] bg-sidebar border border-hairline">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[13.5px] font-semibold text-white">Priority tasks</h3>
              <a href="/tasks" className="text-[12px] text-textSecondary hover:text-white">
                Open board →
              </a>
            </div>
            <div className="space-y-2">
              {(showLive ? tasks : []).map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-lg bg-surface border border-hairline text-[12.5px] flex justify-between gap-3"
                >
                  <span className="truncate">{t.title}</span>
                  <span className="text-textMuted shrink-0">{t.clientName}</span>
                </div>
              ))}
              {!showLive || tasks.length === 0 ? (
                <div className="text-[12.5px] text-textSecondary">No priority tasks</div>
              ) : null}
            </div>
          </div>
          <div className="p-5 rounded-[12px] bg-sidebar border border-hairline">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[13.5px] font-semibold text-white">Upcoming schedule</h3>
              <a href="/calendar" className="text-[12px] text-textSecondary hover:text-white">
                Open calendar →
              </a>
            </div>
            <div>
              {(showLive ? events : []).map((e) => (
                <div
                  key={e.id}
                  className="p-3 rounded-lg bg-surface border border-hairline mb-2 text-[12.5px] flex justify-between gap-3"
                >
                  <span className="truncate">{e.title}</span>
                  <span className="text-textMuted shrink-0">{e.timeText}</span>
                </div>
              ))}
              {!showLive || events.length === 0 ? (
                <div className="text-[12.5px] text-textSecondary">Nothing coming up</div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-[12px] bg-sidebar border border-hairline">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-[13.5px] font-semibold text-white">Client requests</h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[11px] text-amber-300 font-medium">
                {pending.length} pending
              </span>
            </div>
            <span className="text-[11.5px] text-textMuted hidden sm:inline">
              Approve to move to Kanban To do
            </span>
          </div>
          <div className="space-y-2">
            {pending.length === 0 ? (
              <div className="py-4 text-center text-[12.5px] text-textSecondary">
                All client requests reviewed.
              </div>
            ) : (
              pending.map((r) => (
                <div
                  key={r.id}
                  className="p-3 rounded-[9px] bg-surface border border-hairline flex flex-wrap items-center justify-between gap-3 text-[12.5px]"
                >
                  <div className="min-w-0">
                    <div className="text-white font-medium">{r.title}</div>
                    <div className="text-[11px] text-textMuted mt-0.5">
                      {r.clientName} · {r.priority} · {r.created}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => review(r.id, "Approved")}
                      className="px-2.5 py-1 rounded-[7px] bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11.5px] font-medium"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => review(r.id, "Rejected")}
                      className="px-2.5 py-1 rounded-[7px] bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-[11.5px] font-medium"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-5 rounded-[12px] bg-sidebar border border-hairline">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-[13.5px] font-semibold text-white">Client rooms</h3>
              <span className="px-2 py-0.5 rounded-full bg-surface border border-hairline text-[11px] text-textSecondary">
                {totalClients}
              </span>
            </div>
            <button
              onClick={openNewRoom}
              className="px-3 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold"
            >
              + New room
            </button>
          </div>
          {!showLive || clients.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-textSecondary">
              No client rooms yet. Toggle active studio data or create a new client room.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {clients.map((c) => (
                <button
                  key={c.id}
                  onClick={() => selectClient(c.id)}
                  className="p-4 rounded-[12px] bg-sidebar border border-hairline cursor-pointer hover:border-hairlineLight text-left"
                >
                  <div className="font-semibold text-[13px] text-white">{c.name}</div>
                  <div className="text-[11.5px] text-textSecondary mt-1">{c.process}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
