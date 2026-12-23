"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addSticky, updateSticky } from "@/app/(studio)/canvas/actions";
import { useUi } from "@/components/ui-context";

type StickyRow = { id: string; text: string };

export function CanvasView({ stickies }: { stickies: StickyRow[] }) {
  const router = useRouter();
  const { toast } = useUi();
  const [busy, setBusy] = useState(false);

  async function add() {
    if (busy) return;
    setBusy(true);
    await addSticky();
    setBusy(false);
    toast("Sticky added");
    router.refresh();
  }

  return (
    <section className="flex-1 flex flex-col overflow-hidden bg-canvas dotted-bg relative p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[16px] font-semibold text-white">Infinite Canvas</h2>
        <div className="flex gap-2">
          <button
            onClick={add}
            disabled={busy}
            className="px-3 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold disabled:opacity-60"
          >
            + Add sticky
          </button>
          <button
            onClick={() => toast("Canvas snapshot saved")}
            className="px-3 py-1.5 rounded-[8px] bg-surface border border-hairline text-[12px] text-white"
          >
            Save
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl">
        {stickies.map((s) => (
          <textarea
            key={s.id}
            defaultValue={s.text}
            rows={3}
            onBlur={async (e) => {
              const v = e.target.value.trim();
              if (v && v !== s.text) {
                await updateSticky(s.id, v);
                toast("Sticky saved");
                router.refresh();
              }
            }}
            className="p-4 rounded-[12px] bg-[#1C1B12] border border-amber-400/40 text-amber-100 text-[13px] resize-none outline-none focus:border-amber-300/70"
          />
        ))}
      </div>
    </section>
  );
}
