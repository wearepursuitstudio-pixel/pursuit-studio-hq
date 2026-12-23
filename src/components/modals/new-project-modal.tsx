"use client";

import { useState } from "react";
import { createProject } from "@/app/(studio)/process/actions";
import { Select } from "@/components/ui/select";
import { useUi } from "@/components/ui-context";
import { useRouter } from "next/navigation";

export type ProjectModalClient = { id: string; name: string };
export type ProjectModalTemplate = { id: string; name: string; pricing: string };

export function NewProjectModal({
  clients,
  templates,
  defaultClientId,
  onClose,
}: {
  clients: ProjectModalClient[];
  templates: ProjectModalTemplate[];
  defaultClientId?: string;
  onClose: () => void;
}) {
  const { toast } = useUi();
  const router = useRouter();
  const [name, setName] = useState("");
  const [clientId, setClientId] = useState(
    defaultClientId && clients.some((c) => c.id === defaultClientId)
      ? defaultClientId
      : clients[0]?.id ?? "",
  );
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");
  const [status, setStatus] = useState("Active");
  const [timeline, setTimeline] = useState("");
  const [team, setTeam] = useState("Gum");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    const res = await createProject({ name, clientId, templateId, status, timeline, team });
    setBusy(false);
    if (!res.ok) {
      toast(res.error ?? "Could not create project");
      return;
    }
    const tpl = templates.find((t) => t.id === templateId);
    toast(`Created "${name.trim()}" from ${tpl?.name ?? "template"}`);
    onClose();
    router.push(`/process/${res.id}`);
  }

  return (
    <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
      <div className="bg-[#151519] border border-hairlineLight rounded-[14px] w-full max-w-md p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[14px] font-semibold text-white">New Project</h3>
          <button onClick={onClose} className="text-textSecondary hover:text-white text-lg">
            &times;
          </button>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Project name"
            className="w-full bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[13px] text-white outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              value={clientId}
              onChange={setClientId}
              aria-label="Client"
              options={clients.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Select
              value={status}
              onChange={setStatus}
              aria-label="Status"
              options={["Active", "In Review", "On Hold", "Completed"].map((s) => ({
                value: s,
                label: s,
              }))}
            />
          </div>
          <Select
            value={templateId}
            onChange={setTemplateId}
            aria-label="Process template"
            options={templates.map((t) => ({ value: t.id, label: `${t.name} (${t.pricing})` }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              placeholder="Timeline (e.g. Jan – Mar 2027)"
              className="bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[12.5px] text-white outline-none"
            />
            <input
              type="text"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              placeholder="Team (comma separated)"
              className="bg-[#0E0E11] border border-hairline rounded-[8px] px-3 py-2 text-[12.5px] text-white outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-[8px] bg-surface text-[12px] text-textSecondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-1.5 rounded-[8px] bg-white text-canvas text-[12px] font-semibold disabled:opacity-60"
            >
              Create project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
