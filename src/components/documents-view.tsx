"use client";

import { useUi } from "@/components/ui-context";

type DocRow = { id: string; title: string; description: string; content: string };

export function DocumentsView({ docs }: { docs: DocRow[] }) {
  const { toast } = useUi();

  function exportDoc() {
    const body =
      docs.map((d) => `${d.title}\n${"=".repeat(d.title.length)}\n${d.description}\n\n${d.content}`).join("\n\n") ||
      "Bloom Q1 Identity Proposal";
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "bloom-proposal.txt";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Downloaded bloom-proposal.txt");
  }

  return (
    <section className="flex-1 flex flex-col overflow-y-auto bg-canvas dotted-bg px-4 sm:px-8 py-6">
      <div className="max-w-[1100px] mx-auto space-y-4 pb-8 w-full">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[20px] font-semibold text-white">Documents &amp; Proposals</h2>
          <button
            onClick={exportDoc}
            className="px-3.5 py-1.5 rounded-[8px] bg-white text-canvas text-[12.5px] font-semibold"
          >
            Export doc
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {docs.map((d) => (
            <div
              key={d.id}
              className="p-5 rounded-[12px] bg-sidebar border border-hairline space-y-2"
            >
              <div className="text-[14px] font-semibold text-white">{d.title}</div>
              <p className="text-[12px] text-textSecondary">{d.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
