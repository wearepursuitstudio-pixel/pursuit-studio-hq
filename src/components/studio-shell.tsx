"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { toggleViewAsClient } from "@/app/(studio)/actions";
import { ClientRail } from "@/components/shell/client-rail";
import { Topbar } from "@/components/shell/topbar";
import { WorkspaceSidebar } from "@/components/shell/workspace-sidebar";
import { CustomizeSidebarModal } from "@/components/modals/customize-sidebar-modal";
import { NewProjectModal } from "@/components/modals/new-project-modal";
import { NewRoomModal } from "@/components/modals/new-room-modal";
import { SettingsModal } from "@/components/modals/settings-modal";
import { UiContext, type UiContextValue } from "@/components/ui-context";
import {
  DEFAULT_CLIENT_NAV,
  DEFAULT_STUDIO_NAV,
  type ShellClient,
  type ShellHub,
  type ShellMember,
  type ShellRole,
  type ShellStudio,
  type ShellTemplate,
} from "@/lib/shell";

export function StudioShell({
  studio,
  clients,
  activeClient,
  viewAsClient,
  members,
  roles,
  templates,
  hub,
  taskCount,
  projectCount,
  children,
}: {
  studio: ShellStudio;
  clients: ShellClient[];
  activeClient: ShellClient | null;
  viewAsClient: boolean;
  members: ShellMember[];
  roles: ShellRole[];
  templates: ShellTemplate[];
  hub: ShellHub | null;
  taskCount: number;
  projectCount: number;
  children: React.ReactNode;
}) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [settings, setSettings] = useState<{ open: boolean; section?: string }>({ open: false });
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [newRoomOpen, setNewRoomOpen] = useState(false);
  const [newProject, setNewProject] = useState<{ open: boolean; clientId?: string }>({ open: false });
  const [mobileOpen, setMobileOpen] = useState(false);

  const toast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2100);
  }, []);

  const value = useMemo<UiContextValue>(
    () => ({
      toast,
      openSettings: (section?: string) => setSettings({ open: true, section }),
      openCustomizeSidebar: () => setCustomizeOpen(true),
      openNewRoom: () => setNewRoomOpen(true),
      openNewProject: (clientId?: string) => setNewProject({ open: true, clientId }),
      toggleMobileSidebar: () => setMobileOpen((v) => !v),
    }),
    [toast],
  );

  const customizeNav = activeClient
    ? { ...DEFAULT_CLIENT_NAV, ...(activeClient.nav ?? {}) }
    : { ...DEFAULT_STUDIO_NAV, ...(studio.studioNav ?? {}) };

  return (
    <UiContext.Provider value={value}>
      <div className="flex h-screen w-screen overflow-hidden bg-canvas text-textPrimary select-none">
        <ClientRail clients={clients} activeClientId={activeClient?.id ?? null} />
        <WorkspaceSidebar
          studio={studio}
          activeClient={activeClient}
          viewAsClient={viewAsClient}
          taskCount={taskCount}
          projectCount={projectCount}
          mobileOpen={mobileOpen}
        />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          <Topbar activeClient={activeClient} viewAsClient={viewAsClient} hub={hub} />

          {viewAsClient && activeClient ? (
            <div
              id="client-preview-banner"
              className="px-4 py-1.5 bg-[#1B1424] border-b border-fuchsia-500/30 flex items-center justify-center gap-3 text-[12px] text-fuchsia-200 shrink-0 z-20"
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-fuchsia-300" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                Viewing as client · <strong>{activeClient.name}</strong>
              </span>
              <button
                onClick={async () => {
                  toast("Returned to Studio view");
                  await toggleViewAsClient();
                }}
                className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[11px] font-medium text-white transition-colors"
              >
                Back to studio
              </button>
            </div>
          ) : null}

          <main className="flex-1 min-h-0 flex flex-col overflow-hidden">{children}</main>
        </div>

        {settings.open ? (
          <SettingsModal
            studio={{
              name: studio.name,
              currency: studio.currency,
              appearanceMode: studio.appearanceMode,
              hue: studio.hue,
              intensity: studio.intensity,
              trackTime: studio.trackTime,
              ownerRole: studio.ownerRole,
              rolePerms: studio.rolePerms,
            }}
            members={members}
            roles={roles}
            templates={templates}
            initialSection={settings.section}
            onClose={() => setSettings({ open: false })}
          />
        ) : null}

        {customizeOpen ? (
          <CustomizeSidebarModal
            inClient={Boolean(activeClient)}
            clientName={activeClient?.name}
            nav={customizeNav}
            onClose={() => setCustomizeOpen(false)}
          />
        ) : null}

        {newRoomOpen ? <NewRoomModal onClose={() => setNewRoomOpen(false)} /> : null}

        {newProject.open ? (
          <NewProjectModal
            clients={clients.map((c) => ({ id: c.id, name: c.name }))}
            templates={templates.map((t) => ({ id: t.id, name: t.name, pricing: t.pricing }))}
            defaultClientId={newProject.clientId}
            onClose={() => setNewProject({ open: false })}
          />
        ) : null}

        <div
          id="toast"
          className={`pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] transition-all duration-200 ${
            toastMsg ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          }`}
        >
          <div className="bg-[#1b1b1f] border border-[#323238] text-white text-[12px] font-medium px-4 py-2 rounded-full shadow-2xl flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--hub-accent)" }} />
            <span>{toastMsg ?? "Saved"}</span>
          </div>
        </div>
      </div>
    </UiContext.Provider>
  );
}
