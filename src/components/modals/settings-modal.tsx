"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  createProcessTemplate,
  createRole,
  deleteRole,
  updateCurrency,
  updateProcessTemplate,
  updateRolePerms,
} from "@/app/(studio)/actions";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";

type MemberProp = { id: string; name: string; email: string; role: string };
type RoleProp = {
  id: string;
  name: string;
  sub: string;
  locked: boolean;
  perms: { everyClient?: boolean; brandHub?: string } | null;
};
type TemplateProp = { id: string; name: string; pricing: string; notes: string; phasesCount: number };
type StudioProp = {
  name: string;
  currency: string;
  appearanceMode: string;
  hue: number;
  intensity: number;
  trackTime: boolean;
  ownerRole: string;
  rolePerms: { everyClient?: boolean; brandHub?: string } | null;
};

const SETTINGS_GROUPS = [
  {
    title: "Account",
    items: [
      { id: "profile", label: "Profile" },
      { id: "appearance", label: "Appearance" },
      { id: "notifications", label: "Notifications" },
      { id: "connections", label: "Connections" },
    ],
  },
  {
    title: "Studio",
    items: [
      { id: "studio", label: "Studio" },
      { id: "team", label: "Team" },
      { id: "processes", label: "Processes" },
      { id: "skills", label: "Skills" },
      { id: "apps", label: "Apps" },
    ],
  },
  {
    title: "Clients",
    items: [
      { id: "emails", label: "Emails" },
      { id: "welcome", label: "Welcome card" },
      { id: "getting-paid", label: "Getting paid" },
    ],
  },
];

export function SettingsModal({
  studio,
  members,
  roles,
  templates,
  initialSection,
  onClose,
}: {
  studio: StudioProp;
  members: MemberProp[];
  roles: RoleProp[];
  templates: TemplateProp[];
  initialSection?: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const { toast } = useUi();
  const [active, setActive] = useState(initialSection ?? "profile");
  const [search, setSearch] = useState("");
  const [rolesOpen, setRolesOpen] = useState(false);
  const [activeRoleId, setActiveRoleId] = useState(
    roles.find((r) => r.name === "Owner")?.id ?? roles[0]?.id ?? "",
  );
  const [appearanceMode, setAppearanceMode] = useState(studio.appearanceMode || "dark");
  const [hue, setHue] = useState(studio.hue ?? 240);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SETTINGS_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((i) => !q || i.label.toLowerCase().includes(q)),
    })).filter((g) => g.items.length > 0);
  }, [search]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (rolesOpen) setRolesOpen(false);
        else onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rolesOpen, onClose]);

  const activeRole = roles.find((r) => r.id === activeRoleId) ?? roles[0];
  const rolePerms = activeRole?.perms ?? { everyClient: true, brandHub: "Edit" };

  async function changeCurrency(value: string) {
    await updateCurrency(value);
    toast(`Currency: ${value}`);
    router.refresh();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-[1040px] h-[84vh] max-h-[780px] bg-[#141416] border border-[#26262a] rounded-[12px] shadow-2xl flex overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-3.5 right-4 z-20 w-7 h-7 rounded-md hover:bg-[#252528] text-zinc-400 hover:text-white flex items-center justify-center text-lg"
        >
          &times;
        </button>
        <aside className="w-[215px] bg-[#111113] border-r border-[#26262a] flex flex-col shrink-0">
          <div className="p-3 pb-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search settings"
              className="w-full bg-[#1a1a1d] border border-[#26262a] rounded-lg px-2.5 py-1.5 text-[12px] text-white outline-none"
            />
          </div>
          <nav className="flex-1 overflow-y-auto px-2.5 pb-4 pt-1 space-y-3 text-[12.5px]">
            {filteredGroups.map((g) => (
              <div key={g.title}>
                <div className="px-2.5 mb-1 text-[11px] font-medium text-zinc-500">{g.title}</div>
                {g.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActive(item.id)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg ${
                      active === item.id
                        ? "bg-[#252528] text-white font-medium"
                        : "text-zinc-400 hover:text-white hover:bg-[#1a1a1d]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ))}
          </nav>
        </aside>
        <main className="flex-1 overflow-y-auto px-6 sm:px-12 py-8">
          <div className="max-w-[660px] mx-auto space-y-4 text-[12.5px]">
            {active === "team" ? (
              <div className="bg-[#18181b] border border-[#26262a] rounded-[10px] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[14px] font-semibold text-white">Team</div>
                    <div className="text-[12px] text-zinc-400">
                      Everyone in the studio and what they can open
                    </div>
                  </div>
                  <button
                    onClick={() => setRolesOpen(true)}
                    className="px-3 py-1.5 rounded-[7px] border border-[#323238] hover:bg-[#252528] text-[12px] text-white"
                  >
                    Manage roles
                  </button>
                </div>
                {members.length === 0 ? (
                  <div className="pt-3 border-t border-[#26262a] text-zinc-400">No team members yet.</div>
                ) : (
                  members.map((m, i) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between pt-3 border-t border-[#26262a] text-[12.5px]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full avatar-striped" />
                        <div>
                          <div className="text-white font-medium">
                            {m.name}
                            {i === 0 ? " · you" : ""}
                          </div>
                          <div className="text-zinc-400 text-[11.5px]">{m.email}</div>
                        </div>
                      </div>
                      <span className="text-zinc-300 capitalize">{m.role === "OWNER" ? "Owner" : m.role === "MEMBER" ? "Member" : "Client"}</span>
                    </div>
                  ))
                )}
              </div>
            ) : active === "processes" ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[15px] font-semibold text-white">Process templates</div>
                    <div className="text-[12px] text-zinc-400">
                      Reusable templates cloned when creating new projects. Update annual pricing & retainer notes here.
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      await createProcessTemplate();
                      toast("Added process template");
                      router.refresh();
                    }}
                    className="px-3 py-1.5 rounded-[7px] bg-white text-canvas text-[12px] font-semibold shrink-0"
                  >
                    + New template
                  </button>
                </div>
                <div className="space-y-3">
                  {templates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="bg-[#18181b] border border-[#26262a] rounded-[10px] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            defaultValue={tpl.name}
                            onBlur={async (e) => {
                              const v = e.target.value.trim();
                              if (v && v !== tpl.name) {
                                await updateProcessTemplate(tpl.id, { name: v });
                                toast("Template renamed");
                                router.refresh();
                              }
                            }}
                            className="bg-transparent text-[14px] font-semibold text-white outline-none border-b border-transparent focus:border-zinc-500"
                          />
                          <span className="px-2 py-0.5 rounded bg-[#252528] text-[11px] text-zinc-300">
                            {tpl.phasesCount} phases
                          </span>
                        </div>
                        <input
                          type="text"
                          defaultValue={tpl.pricing}
                          onBlur={async (e) => {
                            if (e.target.value !== tpl.pricing) {
                              await updateProcessTemplate(tpl.id, { pricing: e.target.value });
                              toast("Pricing updated");
                              router.refresh();
                            }
                          }}
                          className="w-40 bg-[#111113] border border-[#323238] rounded-md px-2 py-1 text-[12px] text-emerald-300 outline-none text-right"
                        />
                      </div>
                      <textarea
                        rows={2}
                        defaultValue={tpl.notes}
                        onBlur={async (e) => {
                          if (e.target.value !== tpl.notes) {
                            await updateProcessTemplate(tpl.id, { notes: e.target.value });
                            toast("Template notes saved");
                            router.refresh();
                          }
                        }}
                        className="w-full bg-[#111113] border border-[#26262a] rounded-md px-2.5 py-1.5 text-[12px] text-zinc-300 outline-none resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : active === "appearance" ? (
              <div className="bg-[#18181b] border border-[#26262a] rounded-[10px] p-5 space-y-4">
                <div className="text-[14px] font-semibold text-white">Appearance</div>
                <div className="flex gap-2">
                  {["system", "light", "dark"].map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setAppearanceMode(m);
                        toast(`Mode: ${m}`);
                      }}
                      className={`px-3 py-1.5 rounded-lg border capitalize ${
                        appearanceMode === m
                          ? "border-white text-white bg-[#252528]"
                          : "border-[#323238] text-zinc-400"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <div className="pt-2">
                  <label className="text-[12px] text-zinc-300">
                    Hue: <span>{hue}</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={hue}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setHue(v);
                      document.documentElement.style.setProperty("--custom-hue", String(v));
                    }}
                    className="w-full accent-white"
                  />
                </div>
              </div>
            ) : (
              <div className="bg-[#18181b] border border-[#26262a] rounded-[10px] p-5 space-y-3">
                <div className="text-[14px] font-semibold text-white capitalize">{active}</div>
                <div className="text-[12.5px] text-zinc-400">
                  Workspace preference controls for {active}.
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#26262a]">
                  <span className="text-[12.5px] text-zinc-200">Currency</span>
                  <Select
                    value={studio.currency}
                    onChange={changeCurrency}
                    aria-label="Currency"
                    className="w-auto bg-[#111113] border border-[#323238] hover:border-[#3A3A44] rounded-lg px-2.5 py-1 text-[12px] text-white"
                    options={[
                      { value: "GBP", label: "£ GBP" },
                      { value: "ZAR", label: "R ZAR" },
                      { value: "USD", label: "$ USD" },
                    ]}
                  />
                </div>
                {active === "profile" ? (
                  <div className="flex items-center justify-between pt-3 border-t border-[#26262a]">
                    <span className="text-[12.5px] text-zinc-200">Session</span>
                    <button
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      className="px-3 py-1.5 rounded-[7px] border border-[#323238] hover:bg-[#252528] text-[12px] text-white"
                    >
                      Sign out
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </main>
      </div>

      {rolesOpen ? (
        <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-[740px] h-[74vh] bg-[#141416] border border-[#2a2a30] rounded-[12px] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#26262a] flex items-center justify-between shrink-0">
              <div className="text-[14px] font-semibold text-white">Roles</div>
              <button
                onClick={() => setRolesOpen(false)}
                className="text-zinc-400 hover:text-white text-lg leading-none"
              >
                &times;
              </button>
            </div>
            <div className="flex flex-1 overflow-hidden">
              <aside className="w-[200px] border-r border-[#26262a] p-2 space-y-1 overflow-y-auto shrink-0">
                {roles.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setActiveRoleId(r.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-[12.5px] ${
                      activeRole?.id === r.id
                        ? "bg-[#252528] text-white"
                        : "text-zinc-400 hover:bg-[#1a1a1d]"
                    }`}
                  >
                    <div className="font-medium">{r.name}</div>
                    <div className="text-[11px] text-zinc-500">{r.sub}</div>
                  </button>
                ))}
              </aside>
              <div className="flex-1 p-5 overflow-y-auto space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[16px] font-semibold text-white">
                    {activeRole?.name ?? "Owner"}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={async () => {
                        const name = `Custom ${roles.length}`;
                        await createRole(name);
                        toast(`Created ${name}`);
                        router.refresh();
                      }}
                      className="px-2.5 py-1 rounded-[7px] border border-[#323238] hover:bg-[#252528] text-[11.5px] text-white"
                    >
                      + New role
                    </button>
                    <button
                      onClick={async () => {
                        if (!activeRole || activeRole.locked || activeRole.name === "Owner") {
                          toast("Owner role cannot be deleted");
                          return;
                        }
                        await deleteRole(activeRole.id);
                        setActiveRoleId(roles.find((r) => r.name === "Owner")?.id ?? "");
                        toast("Role deleted");
                        router.refresh();
                      }}
                      className="px-2.5 py-1 rounded-[7px] border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-[11.5px] text-rose-400"
                    >
                      Delete role
                    </button>
                  </div>
                </div>
                <div className="bg-[#18181b] border border-[#26262a] rounded-[10px] p-4 space-y-3 text-[12.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-200">Every client</span>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!activeRole) return;
                        await updateRolePerms(activeRole.id, {
                          everyClient: !(rolePerms.everyClient ?? true),
                        });
                        router.refresh();
                      }}
                      className={`hq-toggle ${rolePerms.everyClient ?? true ? "on" : ""}`}
                    >
                      <span className="hq-toggle-knob" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-200">Brand Hub</span>
                    <span className="px-2.5 py-1 rounded bg-[#252528] text-white text-[11px]">
                      {rolePerms.brandHub ?? "Edit"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
