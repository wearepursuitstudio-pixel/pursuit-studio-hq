"use client";

import { useState } from "react";

type ArtifactRow = {
  id: string;
  title: string;
  badge: string;
  description: string;
  content: string;
};

export function ArtifactsView({ artifacts }: { artifacts: ArtifactRow[] }) {
  const [activeId, setActiveId] = useState(artifacts[0]?.id ?? "");
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const active = artifacts.find((a) => a.id === activeId) ?? artifacts[0];

  return (
    <section className="flex-1 flex overflow-hidden bg-canvas">
      <aside className="w-[260px] bg-sidebar border-r border-hairline p-3 space-y-1 shrink-0 overflow-y-auto">
        <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-textMuted">
          Artifacts
        </div>
        <div className="space-y-1">
          {artifacts.map((a) => (
            <button
              key={a.id}
              onClick={() => setActiveId(a.id)}
              className={`w-full text-left px-3 py-2 rounded-[8px] text-[12.5px] ${
                active?.id === a.id
                  ? "text-white bg-activePill"
                  : "text-textSecondary hover:text-white hover:bg-surface"
              }`}
            >
              {a.title}
            </button>
          ))}
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-[46px] px-5 border-b border-hairline flex items-center justify-between bg-[#111114]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[13px] font-semibold text-white truncate">
              {active?.title ?? "Artifact"}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-activePill text-[11px] text-textSecondary shrink-0">
              {active?.badge ?? "Live"}
            </span>
          </div>
          <div className="flex items-center bg-[#09090B] border border-hairline rounded-[8px] p-0.5 text-[12px] shrink-0">
            <button
              onClick={() => setTab("preview")}
              className={`px-2.5 py-1 rounded-[6px] ${
                tab === "preview" ? "bg-activePill text-white" : "text-textSecondary hover:text-white"
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setTab("code")}
              className={`px-2.5 py-1 rounded-[6px] ${
                tab === "code" ? "bg-activePill text-white" : "text-textSecondary hover:text-white"
              }`}
            >
              Code
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 dotted-bg">
          {active ? (
            tab === "preview" ? (
              <div className="max-w-3xl bg-[#141418] border border-hairline rounded-[14px] p-8">
                <h3 className="text-[22px] font-semibold text-white">{active.title}</h3>
                <p className="text-[14px] text-textSecondary mt-2">{active.description}</p>
              </div>
            ) : (
              <pre className="max-w-3xl bg-[#141418] border border-hairline rounded-[14px] p-6 text-[12.5px] text-zinc-300 font-mono whitespace-pre-wrap overflow-auto">
                {active.content ||
                  `<article>\n  <h1>${active.title}</h1>\n  <p>${active.description}</p>\n</article>`}
              </pre>
            )
          ) : (
            <div className="text-[13px] text-textSecondary">No artifacts yet.</div>
          )}
        </div>
      </div>
    </section>
  );
}
