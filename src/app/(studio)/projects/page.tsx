import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getActiveClient } from "@/lib/workspace";
import { colorFor, initials } from "@/lib/ui";
import { createProject } from "./actions";

export default async function ProjectsPage() {
  const session = await auth();
  const studioId = session?.user?.studioId as string;
  const workspace = await getActiveClient(studioId);
  const [projects, clients] = await Promise.all([
    prisma.project.findMany({
      where: { studioId, ...(workspace ? { clientId: workspace.id } : {}) },
      orderBy: { updatedAt: "desc" },
      include: { client: true, _count: { select: { tasks: true } } },
    }),
    prisma.client.findMany({ where: { studioId }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        {workspace ? (
          <span className="inline-flex items-center gap-2 rounded-md border border-black/10 dark:border-white/10 px-2 py-1 text-xs text-zinc-500">
            <span
              className="h-4 w-4 rounded flex items-center justify-center text-[8px] font-semibold text-white"
              style={{ backgroundColor: colorFor(workspace.name) }}
            >
              {initials(workspace.name)}
            </span>
            {workspace.name}
          </span>
        ) : null}
      </div>

      <form action={createProject} className="mb-8 rounded-lg border border-black/10 dark:border-white/10 p-4 space-y-3 max-w-xl">
        <div className="font-medium text-sm">New project</div>
        <input
          name="name"
          placeholder="Project name *"
          required
          className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
        />
        <textarea
          name="description"
          placeholder="Description"
          rows={2}
          className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
        />
        <select
          name="clientId"
          required
          defaultValue={workspace?.id ?? ""}
          className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">Select client *</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <input
            name="startDate"
            type="date"
            className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
          />
          <input
            name="dueDate"
            type="date"
            className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-[var(--brand,#FC3E1C)] px-4 py-2 text-sm text-white"
        >
          Create project
        </button>
      </form>

      {projects.length === 0 ? (
        <p className="text-sm text-zinc-500">
          {workspace ? "No projects yet in this workspace." : "No projects yet."}
        </p>
      ) : (
        <ul className="divide-y divide-black/10 dark:divide-white/10 rounded-lg border border-black/10 dark:border-white/10">
          {projects.map((p) => (
            <li key={p.id} className="px-4 py-3">
              <a href={`/projects/${p.id}`} className="font-medium hover:underline">
                {p.name}
              </a>
              <div className="text-xs text-zinc-500">
                {p.client.name} · {p._count.tasks} task{p._count.tasks === 1 ? "" : "s"}
                {p.dueDate ? ` · due ${new Date(p.dueDate).toLocaleDateString()}` : ""}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
