"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { exitClientRoom } from "@/app/(studio)/actions";
import { Icon } from "@/components/icons";
import { useUi } from "@/components/ui-context";
import {
  CLIENT_VIEW_HIDDEN,
  DEFAULT_CLIENT_NAV,
  DEFAULT_STUDIO_NAV,
  MODULE_TITLES,
  type ShellClient,
  type ShellStudio,
} from "@/lib/shell";

type SidebarProps = {
  studio: ShellStudio;
  activeClient: ShellClient | null;
  viewAsClient: boolean;
  taskCount: number;
  projectCount: number;
  mobileOpen: boolean;
};

export function WorkspaceSidebar({
  studio,
  activeClient,
  viewAsClient,
  taskCount,
  projectCount,
  mobileOpen,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast, openSettings, openCustomizeSidebar, toggleMobileSidebar } = useUi();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);

  const inClientRoom = Boolean(activeClient);
  const studioNav = { ...DEFAULT_STUDIO_NAV, ...(studio.studioNav ?? {}) };
  const clientNav = { ...DEFAULT_CLIENT_NAV, ...(activeClient?.nav ?? {}) };

  function visible(key: string): boolean {
    if (key === "more") return true;
    if (inClientRoom) {
      if (viewAsClient) {
        if (CLIENT_VIEW_HIDDEN.has(key)) return false;
        if (key === "overview" || key === "clientsettings") return true;
        return clientNav[key] !== false;
      }
      if (key === "home") return false;
      if (key === "calendar" || key === "process") return studioNav[key] !== false;
      if (key === "overview" || key === "clientsettings") return true;
      return clientNav[key] !== false;
    }
    if (key === "overview" || key === "clientsettings") return false;
    return studioNav[key] !== false;
  }

  const navItems: { key: string; href: string; count?: number }[] = [
    { key: "home", href: "/home" },
    { key: "overview", href: "/overview" },
    { key: "calendar", href: "/calendar" },
    { key: "tasks", href: "/tasks", count: taskCount },
    { key: "finance", href: "/finance" },
    { key: "documents", href: "/documents" },
    { key: "library", href: "/library" },
    { key: "artifacts", href: "/artifacts" },
    { key: "boards", href: "/boards" },
    { key: "canvas", href: "/canvas" },
    { key: "brandhub", href: "/brand-hub" },
    { key: "process", href: "/process", count: projectCount },
  ];

  const filtered = navItems.filter((item) => {
    if (!visible(item.key)) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (MODULE_TITLES[item.key] ?? item.key).toLowerCase().includes(q);
  });

  function isActive(key: string, href: string) {
    if (key === "process") return pathname === "/process" || pathname.startsWith("/process/");
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function closeMobile() {
    if (mobileOpen) toggleMobileSidebar();
  }

  return (
    <aside
      id="workspace-sidebar"
      className={`transition-panel ${
        mobileOpen
          ? "fixed inset-y-0 left-[52px] z-40 flex"
          : "hidden md:flex"
      } w-[216px] bg-sidebar border-r border-hairline flex-col justify-between py-3.5 px-2.5 shrink-0 z-20 overflow-hidden`}
    >
      <div className="min-h-0 flex flex-col">
        <div className="flex items-center justify-between px-2 mb-4">
          <button
            onClick={() => exitClientRoom()}
            className="flex items-center gap-2 cursor-pointer group min-w-0"
          >
            <div className="w-5 h-5 rounded-[6px] bg-[#1C1C22] border border-[#2C2C35] flex items-center justify-center text-[9.5px] font-black text-textPrimary shrink-0">
              {inClientRoom ? (activeClient?.glyph ?? activeClient?.name[0] ?? "C") : "NS"}
            </div>
            <span className="text-[13.5px] font-semibold text-textPrimary tracking-tight truncate">
              {inClientRoom ? activeClient?.name : studio.name}
            </span>
          </button>
          <div className="flex items-center gap-2 text-textSecondary shrink-0">
            <button
              onClick={() => toast("6 unread studio notifications")}
              title="Notifications"
              className="relative hover:text-textPrimary transition-colors"
            >
              <Icon name="bell" className="w-3.5 h-3.5" />
              <span className="absolute -top-1.5 -right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#F4F4F6] text-zinc-950 text-[9px] font-bold flex items-center justify-center">
                6
              </span>
            </button>
            <button
              onClick={() => setSearchOpen((v) => !v)}
              title="Quick search"
              className="hover:text-textPrimary transition-colors"
            >
              <Icon name="search" className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {searchOpen ? (
          <div id="sidebar-search-bar" className="px-2 mb-2.5">
            <div className="flex items-center gap-1.5 bg-surface border border-hairlineLight rounded-[8px] px-2 py-1">
              <Icon name="search" className="w-3.5 h-3.5 text-textMuted shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter views..."
                className="w-full bg-transparent text-[12px] text-white outline-none"
              />
              <button
                onClick={() => {
                  setQuery("");
                  setSearchOpen(false);
                }}
                title="Close search"
                className="text-textMuted hover:text-white text-xs leading-none"
              >
                &times;
              </button>
            </div>
          </div>
        ) : null}

        <nav className="space-y-0.5 text-[13px] font-medium overflow-y-auto pr-0.5">
          {filtered.map((item) => {
            const active = isActive(item.key, item.href);
            const base = `nav-item w-full flex items-center ${
              item.count !== undefined ? "justify-between" : ""
            } px-2.5 py-1.5 rounded-[8px] transition-colors ${
              active
                ? "bg-activePill text-white font-medium"
                : "text-textSecondary hover:text-textPrimary hover:bg-surface"
            }`;
            const inner = (
              <>
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">
                    <Icon name={item.key} className="w-4 h-4" />
                  </span>
                  <span className="truncate">{MODULE_TITLES[item.key]}</span>
                </div>
                {item.count !== undefined ? (
                  <span className="text-[11px] text-textMuted font-medium">{item.count}</span>
                ) : null}
              </>
            );
            if (item.key === "home") {
              return (
                <button key={item.key} onClick={() => exitClientRoom()} className={base}>
                  {inner}
                </button>
              );
            }
            return (
              <Link key={item.key} href={item.href} onClick={closeMobile} className={base}>
                {inner}
              </Link>
            );
          })}

          <button
            onClick={(e) => {
              e.stopPropagation();
              setMoreOpen((v) => !v);
            }}
            className={`nav-item w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[8px] transition-colors ${
              moreOpen
                ? "text-textPrimary bg-surface"
                : "text-textSecondary hover:text-textPrimary hover:bg-surface"
            }`}
          >
            <Icon name="more" className="w-4 h-4 shrink-0" />
            <span className="truncate">More</span>
          </button>

          {moreOpen ? (
            <div
              id="more-menu-popover"
              className="mt-1.5 p-1.5 rounded-[12px] bg-[#161619] border border-[#2A2A30] shadow-2xl space-y-0.5"
            >
              <button
                onClick={() => {
                  setMoreOpen(false);
                  closeMobile();
                  if (inClientRoom) router.push("/client-settings");
                  else openSettings();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[12.5px] font-medium text-textPrimary hover:bg-[#222228] transition-colors"
              >
                <Icon name="settings" className="w-4 h-4 text-textSecondary shrink-0" />
                <span>{inClientRoom ? "Client settings" : "Studio settings"}</span>
              </button>
              <button
                onClick={() => {
                  setMoreOpen(false);
                  openCustomizeSidebar();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[12.5px] font-medium text-textPrimary hover:bg-[#222228] transition-colors"
              >
                <Icon name="panel" className="w-4 h-4 text-textSecondary shrink-0" />
                <span>Customize sidebar</span>
              </button>
            </div>
          ) : null}
        </nav>
      </div>

      <div className="pt-3 border-t border-hairline space-y-2">
        <button
          onClick={() => {
            if (inClientRoom) router.push("/client-settings");
            else openSettings();
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-full bg-[#151518] border border-hairline hover:border-hairlineLight transition-colors text-[12px]"
        >
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full border border-dashed border-textMuted" />
            <span className="text-textSecondary font-medium">Getting started</span>
          </div>
          <span className="text-[11px] text-textMuted font-medium">0 of 5</span>
        </button>
      </div>
    </aside>
  );
}
