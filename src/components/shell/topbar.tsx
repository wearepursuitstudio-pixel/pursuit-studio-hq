"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toggleViewAsClient } from "@/app/(studio)/actions";
import { publishBrandHub } from "@/app/(studio)/brand-hub/actions";
import { Icon } from "@/components/icons";
import { useUi } from "@/components/ui-context";
import { MODULE_TITLES, type ShellClient, type ShellHub } from "@/lib/shell";

export function Topbar({
  activeClient,
  viewAsClient,
  hub,
}: {
  activeClient: ShellClient | null;
  viewAsClient: boolean;
  hub: ShellHub | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast, toggleMobileSidebar } = useUi();
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [changes, setChanges] = useState(hub?.pendingChanges ?? 0);
  const [publishing, setPublishing] = useState(false);

  const inClientRoom = Boolean(activeClient);
  let key = "home";
  if (pathname === "/overview") key = "overview";
  else if (pathname.startsWith("/tasks")) key = "tasks";
  else if (pathname.startsWith("/process")) key = "process";
  else if (pathname.startsWith("/calendar")) key = "calendar";
  else if (pathname.startsWith("/brand-hub")) key = "brandhub";
  else if (pathname.startsWith("/finance")) key = "finance";
  else if (pathname.startsWith("/documents")) key = "documents";
  else if (pathname.startsWith("/library")) key = "library";
  else if (pathname.startsWith("/artifacts")) key = "artifacts";
  else if (pathname.startsWith("/boards")) key = "boards";
  else if (pathname.startsWith("/canvas")) key = "canvas";
  else if (pathname.startsWith("/client-settings")) key = "clientsettings";

  const title =
    key === "overview" && inClientRoom
      ? `${activeClient?.name} · Overview`
      : MODULE_TITLES[key] ?? "Brand Hub";

  const showHubControls = pathname === "/brand-hub" && !viewAsClient && Boolean(hub);

  async function publish() {
    if (!hub || publishing) return;
    setPublishing(true);
    const res = await publishBrandHub(hub.id);
    setPublishing(false);
    if (res.ok) {
      setChanges(0);
      toast("Brand Hub published");
      router.refresh();
    }
  }

  return (
    <header className="h-[48px] px-4 sm:px-6 border-b border-hairline bg-[#111114] flex items-center justify-between shrink-0 z-30">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          onClick={toggleMobileSidebar}
          className="md:hidden p-1.5 rounded-md bg-surface border border-hairline text-textSecondary"
        >
          <Icon name="menu" className="w-3.5 h-3.5" />
        </button>
        <div id="topbar-context-label" className="flex items-center gap-2 text-[13px] font-medium text-textPrimary min-w-0">
          <span id="topbar-context-icon" className="text-textSecondary flex items-center shrink-0">
            <Icon name={key} className="w-4 h-4" />
          </span>
          <span id="topbar-context-title" className="truncate">
            {title}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {inClientRoom ? (
          <button
            id="client-view-toggle-btn"
            onClick={async () => {
              toast(viewAsClient ? "Returned to Studio view" : `Viewing as ${activeClient?.name}`);
              await toggleViewAsClient();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-surface border border-hairline hover:border-hairlineLight text-[12px] font-medium text-textSecondary hover:text-white transition-colors"
          >
            <Icon name="eye" className="w-3.5 h-3.5" />
            <span>{viewAsClient ? "Studio view" : "View as client"}</span>
          </button>
        ) : null}

        {showHubControls && hub ? (
          <div id="hub-mode-controls" className="flex items-center gap-2">
            <div className="flex items-center bg-[#09090B] border border-[#26262C] rounded-[9px] p-0.5 text-[12px] font-medium">
              <button
                onClick={() => setMode("edit")}
                className={`px-3 py-1 rounded-[7px] ${
                  mode === "edit" ? "bg-[#222228] text-white" : "text-textSecondary hover:text-white"
                }`}
              >
                Edit
              </button>
              <button
                onClick={() => setMode("preview")}
                className={`px-3 py-1 rounded-[7px] ${
                  mode === "preview" ? "bg-[#222228] text-white" : "text-textSecondary hover:text-white"
                }`}
              >
                Preview
              </button>
            </div>
            <span id="publish-status-text" className="hidden xl:inline text-[12px] text-textSecondary">
              {changes > 0 ? `${changes} changes since live` : "All changes live"}
            </span>
            <button
              onClick={publish}
              disabled={publishing}
              className="px-3 py-1.5 rounded-[8px] bg-white hover:bg-zinc-100 text-[#0b0b0d] text-[12px] font-semibold disabled:opacity-60"
            >
              Publish
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
