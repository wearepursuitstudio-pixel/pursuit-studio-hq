"use client";

import { useRouter } from "next/navigation";
import { updateNavVisibility } from "@/app/(studio)/actions";
import { Icon } from "@/components/icons";
import { useUi } from "@/components/ui-context";

export type NavKey =
  | "home"
  | "overview"
  | "tasks"
  | "finance"
  | "documents"
  | "library"
  | "artifacts"
  | "boards"
  | "canvas"
  | "brandhub"
  | "process"
  | "clientsettings";

const LABELS: Record<NavKey, string> = {
  home: "Home",
  overview: "Overview",
  tasks: "Tasks",
  finance: "Finance",
  documents: "Documents",
  library: "Library",
  artifacts: "Artifacts",
  boards: "Boards",
  canvas: "Canvas",
  brandhub: "Brand Hub",
  process: "Projects",
  clientsettings: "Client settings",
};

export function CustomizeSidebarModal({
  inClient,
  clientName,
  nav,
  onClose,
}: {
  inClient: boolean;
  clientName?: string;
  nav: Record<string, boolean>;
  onClose: () => void;
}) {
  const router = useRouter();
  const { toast } = useUi();
  const items: NavKey[] = inClient
    ? ["overview", "tasks", "finance", "documents", "library", "artifacts", "boards", "canvas", "brandhub", "clientsettings"]
    : ["home", "tasks", "finance", "documents", "library", "artifacts", "boards", "canvas", "brandhub", "process"];
  const locked = new Set<NavKey>(inClient ? ["overview", "clientsettings"] : ["home"]);

  async function toggle(key: NavKey) {
    const next = nav[key] === false;
    await updateNavVisibility(inClient ? "client" : "studio", key, next);
    toast(`${LABELS[key]} ${next ? "shown" : "hidden"}`);
    router.refresh();
  }

  return (
    <div
      className="fixed inset-0 z-[55] bg-black/60 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[330px] bg-[#1C1C1F] border border-[#2F2F36] rounded-[16px] shadow-2xl overflow-hidden">
        <div className="px-5 pt-4 pb-3 border-b border-[#2A2A30] flex items-center justify-between">
          <div>
            <h3 className="text-[14px] font-semibold text-white">Customize sidebar</h3>
            <p className="text-[12px] text-textSecondary mt-0.5">
              {inClient ? `Only for ${clientName ?? "this client"}` : "Studio sidebar"}
            </p>
          </div>
          <button onClick={onClose} className="text-textSecondary hover:text-white text-lg leading-none">
            &times;
          </button>
        </div>
        <div className="p-2 max-h-[65vh] overflow-y-auto space-y-0.5">
          {items.map((key) => {
            const isOn = nav[key] !== false;
            const isLocked = locked.has(key);
            return (
              <div
                key={key}
                className="px-3 py-2 rounded-[9px] hover:bg-[#242429] flex items-center justify-between gap-2 transition-colors"
              >
                <div className={`flex items-center gap-2.5 text-[13px] ${isOn ? "text-white" : "text-textMuted"} min-w-0`}>
                  <span className="text-textSecondary shrink-0">
                    <Icon name={key} className="w-4 h-4" />
                  </span>
                  <span className="truncate">{LABELS[key]}</span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  {!isLocked ? (
                    <span className={isOn ? "text-textSecondary" : "text-textMuted"}>
                      <Icon name={isOn ? "eye" : "eyeOff"} className="w-3.5 h-3.5" />
                    </span>
                  ) : null}
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => toggle(key)}
                    className={`hq-toggle ${isOn ? "on" : ""} ${isLocked ? "opacity-40 cursor-not-allowed" : ""}`}
                  >
                    <span className="hq-toggle-knob" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
