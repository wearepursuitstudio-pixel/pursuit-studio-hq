"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { inviteClientPerson, updateClientSettings } from "@/app/(studio)/client-settings/actions";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";

type CSProject = { id: string; name: string; status: string; pct: number };

export function ClientSettingsView({
  client,
  people,
  projects,
  autoFocusInvite = false,
}: {
  client: {
    id: string;
    name: string;
    glyph: string | null;
    color: string;
    textColor: string;
    sinceLabel: string;
    helperEnabled: boolean;
    language: string;
  };
  people: { id: string; name: string; email: string }[];
  projects: CSProject[];
  autoFocusInvite?: boolean;
}) {
  const router = useRouter();
  const { toast, openCustomizeSidebar, openNewProject } = useUi();
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const inviteNameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!autoFocusInvite) return;
    const id = window.setTimeout(() => {
      inviteNameRef.current?.scrollIntoView({ block: "center" });
      inviteNameRef.current?.focus({ preventScroll: true });
    }, 150);
    return () => window.clearTimeout(id);
  }, [autoFocusInvite]);

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim() || busy) return;
    setBusy(true);
    const res = await inviteClientPerson(inviteName, inviteEmail);
    setBusy(false);
    if (!res.ok) {
      toast("Could not send invite");
      return;
    }
    setInviteName("");
    setInviteEmail("");
    toast("Invite sent");
    router.refresh();
  }

  async function toggleHelper() {
    const next = !client.helperEnabled;
    await updateClientSettings({ helperEnabled: next });
    toast(next ? "Helper Agent enabled" : "Helper Agent disabled");
    router.refresh();
  }

  async function changeLanguage(value: string) {
    await updateClientSettings({ language: value });
    toast(`Language updated: ${value}`);
    router.refresh();
  }

  return (
    <section className="flex-1 flex flex-col overflow-y-auto bg-canvas px-4 sm:px-8 py-6">
      <div className="max-w-[980px] mx-auto space-y-5 pb-12 w-full">
        <div className="flex items-center gap-3.5 pb-1">
          <div
            className="w-11 h-11 rounded-[10px] font-black text-[18px] flex items-center justify-center shrink-0"
            style={{ backgroundColor: client.color, color: client.textColor }}
          >
            {client.glyph || client.name[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[18px] font-semibold text-white">{client.name}</h2>
              <span className="w-2 h-2 rounded-full bg-pink-500" />
            </div>
            <div className="text-[12px] text-textSecondary">Client since {client.sinceLabel}</div>
          </div>
        </div>

        <div className="rounded-[12px] bg-sidebar border border-hairline p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-[13.5px] font-semibold text-white">People</h3>
              <p className="text-[12px] text-textSecondary mt-0.5">
                Who can sign in to their room. They get a code by email, never a password.
              </p>
            </div>
            <button
              onClick={() => toast("Invite email preview opened")}
              className="text-[12px] text-textSecondary hover:text-white shrink-0"
            >
              See the invite
            </button>
          </div>
          <form onSubmit={invite} className="flex flex-col sm:flex-row gap-2.5">
            <input
              ref={inviteNameRef}
              type="text"
              required
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              placeholder="Name"
              className="flex-1 bg-[#18181C] border border-hairline focus:border-hairlineLight rounded-[8px] px-3 py-2 text-[12.5px] text-white outline-none"
            />
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Email"
              className="flex-1 bg-[#18181C] border border-hairline focus:border-hairlineLight rounded-[8px] px-3 py-2 text-[12.5px] text-white outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-[8px] bg-surface hover:bg-activePill border border-hairlineLight text-[12.5px] font-medium text-white shrink-0 disabled:opacity-60"
            >
              + Invite
            </button>
          </form>
          <div className="space-y-2">
            {people.map((p) => (
              <div
                key={p.id}
                className="px-3 py-2 rounded-[8px] bg-surface border border-hairline flex items-center justify-between gap-3 text-[12.5px]"
              >
                <span className="text-white font-medium truncate">{p.name}</span>
                <span className="text-textMuted truncate">{p.email}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[12px] bg-sidebar border border-hairline p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[13.5px] font-semibold text-white">Projects</h3>
            <button
              onClick={() => openNewProject(client.id)}
              className="px-3 py-1.5 rounded-[8px] bg-surface hover:bg-activePill border border-hairlineLight text-[12px] font-medium text-white"
            >
              + New project
            </button>
          </div>
          <div className="space-y-2.5 pt-1">
            {projects.length === 0 ? (
              <div className="text-[12.5px] text-textSecondary py-2">
                No projects yet for {client.name}.
              </div>
            ) : (
              projects.map((proj) => (
                <button
                  key={proj.id}
                  onClick={() => router.push(`/process/${proj.id}`)}
                  className="w-full px-3.5 py-2.5 rounded-[9px] bg-surface border border-hairline hover:border-hairlineLight flex items-center gap-4 cursor-pointer transition-colors text-left"
                >
                  <div className="min-w-0 shrink-0">
                    <span className="text-[13px] font-medium text-white">{proj.name}</span>
                    <span className="text-[11.5px] text-textMuted ml-2">{proj.status}</span>
                  </div>
                  <div className="flex-1 h-1 rounded-full bg-[#25252B] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${proj.pct}%`, backgroundColor: "#B4F000" }}
                    />
                  </div>
                  <span className="text-[11.5px] text-textMuted shrink-0">{proj.pct}%</span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[12px] bg-sidebar border border-hairline divide-y divide-hairline">
          <div className="px-5 py-3 text-[13px] font-semibold text-white">What they see</div>
          <div className="px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-white">Their sidebar</div>
              <div className="text-[12px] text-textSecondary mt-0.5">
                Which pages are in their sidebar, and which only your studio sees
              </div>
            </div>
            <button
              onClick={openCustomizeSidebar}
              className="px-3 py-1.5 rounded-[8px] bg-surface hover:bg-activePill border border-hairlineLight text-[12px] font-medium text-white shrink-0"
            >
              Customize sidebar
            </button>
          </div>
          <div className="px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-white">Helper Agent</div>
              <div className="text-[12px] text-textSecondary mt-0.5">
                Answers how their room works and points questions about the work to you
              </div>
            </div>
            <button
              onClick={toggleHelper}
              className={`hq-toggle ${client.helperEnabled ? "on" : ""}`}
            >
              <span className="hq-toggle-knob" />
            </button>
          </div>
          <div className="px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-white">Language</div>
              <div className="text-[12px] text-textSecondary mt-0.5">
                Their room, the words of their emails and the labels on their papers
              </div>
            </div>
            <Select
              value={client.language}
              onChange={changeLanguage}
              aria-label="Language"
              className="w-auto bg-[#18181C] border border-hairlineLight hover:border-[#3A3A44] rounded-[8px] px-3 py-1.5 text-[12px] text-white"
              options={["English", "Afrikaans", "French", "Spanish"].map((l) => ({ value: l, label: l }))}
            />
          </div>
          <div className="px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-white">Welcome card</div>
              <div className="text-[12px] text-textSecondary mt-0.5">
                What they read the first time they open their room
              </div>
            </div>
            <button
              onClick={() => toast("Welcome card editor opened")}
              className="px-3 py-1.5 rounded-[8px] bg-surface hover:bg-activePill border border-hairlineLight text-[12px] font-medium text-white shrink-0"
            >
              Make one
            </button>
          </div>
          <div className="px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-medium text-white">Delete client</div>
              <div className="text-[12px] text-textSecondary mt-0.5">
                Everyone loses access, projects and files included
              </div>
            </div>
            <button
              onClick={() => toast("Delete client disabled in preview")}
              className="px-3 py-1.5 rounded-[8px] bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-[12px] font-medium text-rose-400 shrink-0"
            >
              Delete client
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
