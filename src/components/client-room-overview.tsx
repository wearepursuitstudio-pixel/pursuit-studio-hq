"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  approveMilestone,
  createClientRequest,
  payClientInvoices,
} from "@/app/(studio)/overview/actions";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";

type OverviewProject = {
  id: string;
  name: string;
  timeline: string;
  status: string;
  pct: number;
  tasks: { id: string; title: string; completed: boolean }[];
};
type OverviewInvoice = {
  id: string;
  code: string;
  due: string;
  amount: number;
  status: string;
};
type OverviewRequest = {
  id: string;
  title: string;
  priority: string;
  status: string;
};

export function ClientRoomOverview({
  client,
  projects,
  invoices,
  requests,
}: {
  client: { id: string; name: string; glyph: string | null; color: string; textColor: string };
  projects: OverviewProject[];
  invoices: OverviewInvoice[];
  requests: OverviewRequest[];
}) {
  const router = useRouter();
  const { toast } = useUi();
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Normal");
  const [busy, setBusy] = useState(false);

  const pendingInvoices = invoices.filter((i) => i.status !== "Paid");
  const totalDue = pendingInvoices.reduce((s, i) => s + i.amount, 0);

  async function approve(projectId: string) {
    const res = await approveMilestone(projectId);
    toast(res.message);
    router.refresh();
  }

  async function pay() {
    await payClientInvoices(client.id);
    toast(`Payment received for ${client.name}`);
    router.refresh();
  }

  async function submitRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || busy) return;
    setBusy(true);
    const res = await createClientRequest({ clientId: client.id, title, priority });
    setBusy(false);
    if (!res.ok) {
      toast("Could not send request");
      return;
    }
    setTitle("");
    toast("Request sent to studio for approval");
    router.refresh();
  }

  return (
    <section className="flex-1 flex flex-col overflow-y-auto bg-canvas dotted-bg px-4 sm:px-8 py-6">
      <div className="max-w-[1040px] mx-auto space-y-5 pb-10 w-full">
        <div className="p-6 sm:p-7 rounded-[16px] bg-sidebar border border-hairline flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span
                className="w-7 h-7 rounded-[7px] font-black text-[12px] flex items-center justify-center"
                style={{ backgroundColor: client.color, color: client.textColor }}
              >
                {client.glyph || client.name[0]}
              </span>
              <span className="text-[12px] font-medium text-textSecondary">
                {client.name} Client Room
              </span>
            </div>
            <h2 className="text-[26px] sm:text-[30px] font-semibold text-white tracking-tight">
              Hello, <span>{client.name}</span>
            </h2>
            <p className="text-[13px] text-textSecondary">
              Here is where your active projects, milestones, and invoices stand. Submit a new request anytime.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/brand-hub"
              className="px-3.5 py-2 rounded-[9px] bg-surface border border-hairline hover:border-hairlineLight text-[12.5px] font-medium text-white transition-colors"
            >
              Open Brand Hub
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 p-5 sm:p-6 rounded-[16px] bg-sidebar border border-hairline space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14.5px] font-semibold text-white">
                Open projects &amp; milestones
              </h3>
              <span className="text-[11.5px] text-textMuted">{projects.length} active</span>
            </div>
            <div className="space-y-4">
              {projects.length === 0 ? (
                <div className="p-4 rounded-[12px] bg-surface border border-hairline text-[12.5px] text-textSecondary">
                  No active projects assigned to {client.name} yet.
                </div>
              ) : (
                projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-4 rounded-[12px] bg-surface border border-hairline space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[14px] font-semibold text-white">{proj.name}</div>
                        <div className="text-[11.5px] text-textMuted mt-0.5">
                          {proj.timeline} · {proj.status}
                        </div>
                      </div>
                      <span className="text-[12.5px] font-semibold text-white">{proj.pct}%</span>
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
                    <div className="space-y-2 pt-1">
                      {proj.tasks.slice(0, 4).map((t) => (
                        <div key={t.id} className="flex items-center justify-between text-[12.5px]">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-4 h-4 rounded-full ${
                                t.completed
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                  : "bg-[#222229] text-textMuted border border-hairline"
                              } flex items-center justify-center text-[10px] shrink-0`}
                            >
                              {t.completed ? "✓" : "·"}
                            </span>
                            <span
                              className={`truncate ${
                                t.completed ? "text-textSecondary" : "text-white"
                              }`}
                            >
                              {t.title}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => approve(proj.id)}
                      className="w-full py-2 rounded-[9px] bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-[12.5px] font-semibold transition-colors"
                    >
                      Approve current milestone
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-5 p-5 sm:p-6 rounded-[16px] bg-sidebar border border-hairline space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14.5px] font-semibold text-white">Invoices</h3>
              <span className="text-[11.5px] text-textMuted">
                {pendingInvoices.length ? `${pendingInvoices.length} pending` : "All paid"}
              </span>
            </div>
            <div className="divide-y divide-hairline">
              {invoices.length === 0 ? (
                <div className="py-4 text-[12.5px] text-textSecondary">No invoices issued yet.</div>
              ) : (
                invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="py-3 flex items-center justify-between gap-2 text-[12.5px]"
                  >
                    <div>
                      <div className="font-medium text-white">{inv.code}</div>
                      <div className="text-[11px] text-textMuted">{inv.due}</div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-white">
                        £{inv.amount.toLocaleString()}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium ${
                          inv.status === "Paid"
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                            : "bg-sky-500/15 text-sky-300 border border-sky-500/30"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
            {totalDue > 0 ? (
              <button
                onClick={pay}
                className="w-full py-2.5 rounded-[9px] bg-white hover:bg-zinc-100 text-canvas text-[12.5px] font-semibold transition-colors"
              >
                Pay £{totalDue.toLocaleString()} now
              </button>
            ) : (
              <div className="py-2 text-center rounded-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[12px] font-medium">
                All invoices settled
              </div>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6 rounded-[16px] bg-sidebar border border-hairline space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[14.5px] font-semibold text-white">New request</h3>
              <p className="text-[12px] text-textSecondary mt-0.5">
                Need an update, new asset, or sprint task? Send it to the studio for review.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-surface border border-hairline text-[11px] text-textSecondary hidden sm:inline">
              Studio approval queue
            </span>
          </div>
          <form onSubmit={submitRequest} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you need help with? (e.g. Q1 launch deck resize)"
              className="sm:col-span-6 bg-[#0E0E11] border border-hairline focus:border-hairlineLight rounded-[9px] px-3.5 py-2 text-[13px] text-white outline-none"
            />
            <Select
              value={priority}
              onChange={setPriority}
              aria-label="Priority"
              className="w-full sm:col-span-3 bg-[#0E0E11] border border-hairline hover:border-hairlineLight focus:border-hairlineLight rounded-[9px] px-3 py-2 text-[12.5px] text-white"
              options={[
                { value: "Normal", label: "Normal priority" },
                { value: "Urgent", label: "Urgent" },
                { value: "Low", label: "Low priority" },
              ]}
            />
            <button
              type="submit"
              disabled={busy}
              className="sm:col-span-3 px-4 py-2 rounded-[9px] bg-white hover:bg-zinc-100 text-canvas text-[12.5px] font-semibold transition-colors disabled:opacity-60"
            >
              Send request
            </button>
          </form>
          <div className="space-y-2 pt-1">
            {requests.map((r) => (
              <div
                key={r.id}
                className="px-3.5 py-2.5 rounded-[9px] bg-surface border border-hairline flex items-center justify-between gap-2 text-[12.5px]"
              >
                <div className="min-w-0 truncate">
                  <span className="text-white font-medium">{r.title}</span>{" "}
                  <span className="text-textMuted text-[11px]">· {r.priority}</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium shrink-0 ${
                    r.status === "Approved"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : r.status === "Rejected"
                        ? "bg-rose-500/15 text-rose-300"
                        : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
