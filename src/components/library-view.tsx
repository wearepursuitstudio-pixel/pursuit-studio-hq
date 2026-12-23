"use client";

import { useMemo, useState } from "react";
import { useUi } from "@/components/ui-context";

type LibItem = { id: string; name: string; kind: string };

export function LibraryView({ items }: { items: LibItem[] }) {
  const { toast } = useUi();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "folders" | "files">("all");

  const folders = useMemo(
    () =>
      items.filter(
        (i) => i.kind === "folder" && i.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [items, query],
  );
  const files = useMemo(
    () =>
      items.filter(
        (i) => i.kind === "file" && i.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [items, query],
  );

  const allFolders = items.filter((i) => i.kind === "folder").length;
  const allFiles = items.filter((i) => i.kind === "file").length;

  return (
    <section className="flex-1 flex flex-col overflow-y-auto bg-canvas dotted-bg px-4 sm:px-8 py-6">
      <div className="max-w-[1280px] mx-auto space-y-6 pb-8 w-full">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-semibold text-white">Studio Library</h2>
            <p className="text-[12.5px] text-textSecondary mt-0.5">
              {folders.length} folders, {files.length} files
              {query ? ` · ${allFolders} folders, ${allFiles} files total` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search assets..."
              className="bg-sidebar border border-hairline rounded-[8px] px-3 py-1.5 text-[12.5px] text-white outline-none"
            />
            <div className="flex items-center bg-sidebar border border-hairline rounded-[8px] p-0.5 text-[12px]">
              {(
                [
                  ["all", "All"],
                  ["folders", "Folders"],
                  ["files", "Files"],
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
        </div>

        {filter !== "files" ? (
          <div className="space-y-3">
            <div className="text-[12px] font-medium text-textSecondary uppercase tracking-wider">
              Folders
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {folders.map((f) => (
                <button
                  key={f.id}
                  onClick={() => toast(f.name)}
                  className="p-4 rounded-[12px] bg-[#141418] border border-hairline hover:border-hairlineLight text-[13px] font-medium text-white text-left"
                >
                  {f.name}
                </button>
              ))}
              {folders.length === 0 ? (
                <div className="col-span-full text-[12.5px] text-textSecondary">No folders match.</div>
              ) : null}
            </div>
          </div>
        ) : null}

        {filter !== "folders" ? (
          <div className="space-y-3">
            <div className="text-[12px] font-medium text-textSecondary uppercase tracking-wider">
              Recent Files
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {files.map((f) => (
                <button
                  key={f.id}
                  onClick={() => toast(f.name)}
                  className="p-4 rounded-[12px] bg-[#141418] border border-hairline hover:border-hairlineLight text-[12.5px] text-white text-left"
                >
                  {f.name}
                </button>
              ))}
              {files.length === 0 ? (
                <div className="col-span-full text-[12.5px] text-textSecondary">No files match.</div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
