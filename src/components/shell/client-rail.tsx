"use client";

import { useState } from "react";
import { exitClientRoom, selectClient } from "@/app/(studio)/actions";
import { Icon } from "@/components/icons";
import { ClientContextMenu, type ClientContextMenuState } from "@/components/shell/client-context-menu";
import { useUi } from "@/components/ui-context";
import type { ShellClient } from "@/lib/shell";

function RailMark({ client }: { client: ShellClient }) {
  if (client.name === "Bloom") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M5 4h5l2 5 2-5h5l-4 8 4 8h-5l-2-5-2 5H5l4-8-4-8z" />
      </svg>
    );
  }
  if (client.name === "Viral Toolkit") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8}>
        <path d="M5 6l7 12 7-12" />
      </svg>
    );
  }
  if (client.name === "GiveMe") {
    return (
      <span className="text-[8px] font-black leading-none text-center">
        GIVE
        <br />
        ME
      </span>
    );
  }
  if (client.name === "Riverflow") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6}>
        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V5s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      </svg>
    );
  }
  if (client.name === "Whop") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M4 7h16l-3 10H7L4 7z" />
      </svg>
    );
  }
  if (client.name === "Redline") {
    return <span className="font-serif italic font-bold text-sm">R</span>;
  }
  if (client.name === "Stallion") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="8" r="3" />
        <path d="M6 19c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      </svg>
    );
  }
  return <span className="font-black text-[11px]">{client.glyph || client.name.slice(0, 2).toUpperCase()}</span>;
}

export function ClientRail({
  clients,
  activeClientId,
}: {
  clients: ShellClient[];
  activeClientId: string | null;
}) {
  const { openNewRoom, openSettings } = useUi();
  const [menu, setMenu] = useState<ClientContextMenuState>(null);

  return (
    <aside
      id="client-rail"
      className="w-[52px] bg-rail border-r border-hairline flex flex-col items-center py-3 shrink-0 z-30"
    >
      <button
        onClick={() => exitClientRoom()}
        title="HQ Home"
        className="relative w-8 h-8 rounded-[9px] bg-[#F4F4F6] text-[#0C0C0E] flex items-center justify-center mb-3 shadow-xs hover:scale-105 transition-transform"
      >
        {activeClientId === null ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[10px] top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-white"
          />
        ) : null}
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0l-8.69 8.69a.75.75 0 001.061 1.06l8.69-8.69z" />
          <path d="M12 5.432l8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 01-.75-.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75V21a.75.75 0 01-.75.75H5.625a1.875 1.875 0 01-1.875-1.875v-6.198a2.29 2.29 0 00.091-.086L12 5.43z" />
        </svg>
      </button>

      <div className="w-5 h-[1px] bg-hairline mb-3" />

      <div id="rail-workspaces" className="flex-1 flex flex-col items-center gap-2.5 overflow-y-auto pt-2 pb-1 w-full">
        {clients.map((client) => {
          const active = client.id === activeClientId;
          return (
            <button
              key={client.id}
              onClick={() => selectClient(client.id)}
              onContextMenu={(e) => {
                e.preventDefault();
                const rect = e.currentTarget.getBoundingClientRect();
                setMenu({
                  client: { id: client.id, name: client.name },
                  x: e.clientX || rect.right + 6,
                  y: e.clientY || rect.top,
                });
              }}
              title={client.open > 0 ? `${client.name} (${client.open} updates)` : client.name}
              aria-current={active ? "true" : undefined}
              className={`relative w-8 h-8 rounded-[9px] flex items-center justify-center hover:rounded-[7px] transition-all shrink-0 ${
                client.name === "GiveMe" ? "bg-gradient-to-br from-pink-500 to-rose-600 text-white" : ""
              }`}
              style={
                client.name === "GiveMe"
                  ? undefined
                  : { backgroundColor: client.color, color: client.textColor }
              }
            >
              {active ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[10px] top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-white"
                />
              ) : null}
              <RailMark client={client} />
              {client.open > 0 ? (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F4F4F6] text-zinc-950 text-[9.5px] font-bold flex items-center justify-center ring-2 ring-rail">
                  {client.open}
                </span>
              ) : null}
            </button>
          );
        })}
        <button
          onClick={openNewRoom}
          title="Add Client Room"
          className="w-8 h-8 rounded-[9px] border border-dashed border-[#2C2C34] hover:border-[#4A4A56] text-textSecondary hover:text-textPrimary flex items-center justify-center mt-0.5 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      <button
        onClick={() => openSettings()}
        title="Studio Settings"
        className="mt-2 w-8 h-8 rounded-[9px] bg-[#141418] border border-hairline hover:border-hairlineLight text-textSecondary hover:text-textPrimary flex items-center justify-center transition-colors"
      >
        <Icon name="settings" className="w-4 h-4" />
      </button>

      <ClientContextMenu menu={menu} onClose={() => setMenu(null)} />
    </aside>
  );
}
