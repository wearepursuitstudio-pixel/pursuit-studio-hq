"use client";

import { useState } from "react";
import { createClientRoom, exitClientRoom } from "@/app/(studio)/actions";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";

export function NewRoomModal({ onClose }: { onClose: () => void }) {
  const { toast } = useUi();
  const [name, setName] = useState("");
  const [processName, setProcessName] = useState("Brand identity");
  const [fee, setFee] = useState("2500");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    const res = await createClientRoom({
      name,
      process: processName,
      fee: Number(fee) || 0,
    });
    setBusy(false);
    if (!res.ok) {
      toast(res.error ?? "Could not create client room");
      return;
    }
    toast(`Created client room: ${name.trim()}`);
    onClose();
    await exitClientRoom();
  }

  return (
    <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
      <div className="bg-[#151519] border border-hairlineLight rounded-[14px] w-full max-w-md p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[14px] font-semibold text-white">New Client Room</h3>
          <button onClick={onClose} className="text-textSecondary hover:text-white text-lg">
            &times;
          </button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Client name"
            className="w-full bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[13px] text-white outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              value={processName}
              onChange={setProcessName}
              aria-label="Process"
              options={[
                { value: "Brand identity", label: "Brand identity" },
                { value: "Web design & build", label: "Web design & build" },
                { value: "Product sprint", label: "Product sprint" },
              ]}
            />
            <input
              type="number"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              className="bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[12.5px] text-white outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-[8px] bg-surface text-[12px] text-textSecondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold disabled:opacity-60"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
