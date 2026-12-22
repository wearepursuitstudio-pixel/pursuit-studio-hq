"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { colorFor, initials } from "@/lib/ui";
import {
  SettingsModal,
  type SettingsUser,
  type StudioInfo,
  type TeamMember,
} from "@/components/settings-modal";

const nav: { href: string; label: string; icon: React.ReactNode }[] = [
  {
    href: "/dashboard",
    label: "Home",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    href: "/calendar",
    label: "Calendar",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
        <line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" />
        <line x1="3" x2="21" y1="10" y2="10" />
      </svg>
    ),
  },
  {
    href: "/clients",
    label: "Clients",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    href: "/projects",
    label: "Projects",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18" />
      </svg>
    ),
  },
  {
    href: "/tasks",
    label: "Tasks",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: "/process",
    label: "Process",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="M8.5 13.2l7 4.5M15.5 6.3l-7 4.5" />
      </svg>
    ),
  },
  {
    href: "/brand-hub",
    label: "Brand Hub",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
];

export function Sidebar({
  workspaceName,
  user,
  studio,
  members,
}: {
  workspaceName: string | null;
  user: SettingsUser;
  studio: StudioInfo;
  members: TeamMember[];
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <aside className="hidden md:flex w-[216px] shrink-0 flex-col justify-between bg-sidebar border-r border-hairline py-3.5 px-2.5 overflow-hidden z-20">
        <div className="min-h-0 flex flex-col">
          <div className="flex items-center justify-between px-2 mb-4">
            <div className="flex items-center gap-2 cursor-pointer group min-w-0">
              {workspaceName ? (
                <span
                  className="w-5 h-5 rounded-[6px] flex items-center justify-center text-[9.5px] font-black text-white shrink-0"
                  style={{ backgroundColor: colorFor(workspaceName) }}
                >
                  {initials(workspaceName)}
                </span>
              ) : (
                <Image src="/brand/pursuit-icon.svg" alt="" width={20} height={20} />
              )}
              <span className="text-[13.5px] font-semibold text-text-primary tracking-tight truncate">
                {workspaceName ?? "PursuitStudio"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Settings"
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06-.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>

        <nav className="space-y-0.5 text-[13px] font-medium overflow-y-auto pr-0.5">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-item w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[8px] text-text-secondary hover:text-text-primary hover:bg-surface transition-colors"
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="pt-3 border-t border-hairline space-y-2">
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-full bg-[#151518] border border-hairline hover:border-hairline-light transition-colors text-[12px]"
        >
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full border border-dashed border-text-muted" />
            <span className="text-text-secondary font-medium">Studio settings</span>
          </div>
        </button>
        <form action="/api/auth/signout" method="POST">
          <button
            type="submit"
            className="w-full text-left px-2.5 py-1.5 rounded-[8px] text-[12px] text-text-muted hover:text-red-400 transition-colors"
          >
            Sign out
          </button>
        </form>
      </div>

    </aside>

    <SettingsModal
      open={settingsOpen}
      onClose={() => setSettingsOpen(false)}
      user={user}
      studio={studio}
      members={members}
    />
    </>
  );
}
