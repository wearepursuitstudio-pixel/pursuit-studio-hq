"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createInvoice } from "@/app/(studio)/finance/actions";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";
import { money } from "@/lib/process";

type InvoiceRow = {
  id: string;
  code: string;
  description: string;
  clientName: string;
  due: string;
  amount: number;
  status: string;
};

export function FinanceView({
  invoices,
  clients,
  currency,
  kpis,
}: {
  invoices: InvoiceRow[];
  clients: { id: string; name: string }[];
  currency: string;
  kpis: { mrr: number; outstanding: number; collected: number };
}) {
  const router = useRouter();
  const { toast } = useUi();
  const [open, setOpen] = useState(false);
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("2500");
  const [due, setDue] = useState("Due 30 Dec");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const res = await createInvoice({ clientId, description, amount: Number(amount), due });
    setBusy(false);
    if (!res.ok) {
      toast("Could not create invoice");
      return;
    }
    setOpen(false);
    setDescription("");
    toast("Invoice draft created");
    router.refresh();
  }

  return (
    <section className="flex-1 flex flex-col overflow-y-auto bg-canvas dotted-bg px-4 sm:px-8 py-6">
      <div className="max-w-[1200px] mx-auto space-y-5 pb-8 w-full">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-semibold text-white">Finance &amp; Retainers</h2>
            <p className="text-[12.5px] text-textSecondary mt-0.5">
              Monthly recurring studio retainers and recent invoices
            </p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="px-3.5 py-1.5 rounded-[8px] bg-white text-canvas text-[12.5px] font-semibold shrink-0"
          >
            + New invoice
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="p-4 rounded-[12px] bg-sidebar border border-hairline">
            <div className="text-[11.5px] text-textSecondary">MRR</div>
            <div className="text-[24px] font-semibold text-white mt-1">{money(kpis.mrr, currency)}</div>
          </div>
          <div className="p-4 rounded-[12px] bg-sidebar border border-hairline">
            <div className="text-[11.5px] text-textSecondary">Outstanding</div>
            <div className="text-[24px] font-semibold text-amber-400 mt-1">
              {money(kpis.outstanding, currency)}
            </div>
          </div>
          <div className="p-4 rounded-[12px] bg-sidebar border border-hairline">
            <div className="text-[11.5px] text-textSecondary">Collected (Dec)</div>
            <div className="text-[24px] font-semibold text-emerald-400 mt-1">
              {money(kpis.collected, currency)}
            </div>
          </div>
        </div>
        <div className="rounded-[12px] bg-sidebar border border-hairline divide-y divide-hairline text-[13px]">
          {invoices.map((inv) => (
            <div key={inv.id} className="px-4 py-3 flex items-center justify-between gap-3">
              <span className="truncate">
                {inv.clientName} — {inv.description}
              </span>
              <span
                className={`font-medium shrink-0 ${
                  inv.status === "Paid" ? "text-emerald-400" : "text-amber-400"
                }`}
              >
                {inv.status} · {money(inv.amount, currency)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-[#151519] border border-hairlineLight rounded-[14px] w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-semibold text-white">New Invoice</h3>
              <button onClick={() => setOpen(false)} className="text-textSecondary hover:text-white text-lg">
                &times;
              </button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <Select
                value={clientId}
                onChange={setClientId}
                aria-label="Client"
                options={clients.map((c) => ({ value: c.id, label: c.name }))}
              />
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description (e.g. Brand Hub Retainer)"
                className="w-full bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[13px] text-white outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={1}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Amount"
                  className="bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[12.5px] text-white outline-none"
                />
                <input
                  type="text"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                  placeholder="Due date"
                  className="bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[12.5px] text-white outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-3 py-1.5 rounded-[8px] bg-surface text-[12px] text-textSecondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold disabled:opacity-60"
                >
                  Create invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}
