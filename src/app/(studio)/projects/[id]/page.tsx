import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { createTask, toggleTask } from "../actions";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const studioId = session?.user?.studioId as string;

  const project = await prisma.project.findFirst({
    where: { id, studioId },
    include: {
      client: true,
      tasks: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!project) notFound();

  return (
    <div className="p-8 max-w-3xl">
      <a href="/projects" className="text-xs text-zinc-500 hover:underline">
        ← Projects
      </a>
      <h1 className="text-2xl font-semibold tracking-tight mt-2">{project.name}</h1>
      <p className="text-sm text-zinc-500 mt-1">
        {project.client.name}
        {project.dueDate ? ` · due ${new Date(project.dueDate).toLocaleDateString()}` : ""}
      </p>
      {project.description ? (
        <p className="text-sm mt-3">{project.description}</p>
      ) : null}

      <h2 className="text-lg font-semibold mt-8 mb-3">Tasks</h2>
      <form action={createTask} className="flex gap-2 mb-4">
        <input type="hidden" name="projectId" value={project.id} />
        <input
          name="title"
          placeholder="New task"
          required
          className="flex-1 rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
        />
        <input
          name="dueDate"
          type="date"
          className="rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-[var(--brand,#FC3E1C)] px-4 py-2 text-sm text-white"
        >
          Add
        </button>
      </form>

      {project.tasks.length === 0 ? (
        <p className="text-sm text-zinc-500">No tasks yet.</p>
      ) : (
        <ul className="space-y-2">
          {project.tasks.map((t) => (
            <li key={t.id} className="flex items-center gap-3">
              <form action={toggleTask}>
                <input type="hidden" name="id" value={t.id} />
                <button
                  type="submit"
                  className={`h-5 w-5 rounded border border-black/20 dark:border-white/20 flex items-center justify-center text-xs ${
                    t.status === "DONE" ? "bg-[var(--brand,#FC3E1C)] text-white border-transparent" : ""
                  }`}
                  aria-label={t.status === "DONE" ? "Mark undone" : "Mark done"}
                >
                  {t.status === "DONE" ? "✓" : ""}
                </button>
              </form>
              <span className={t.status === "DONE" ? "line-through text-zinc-400 text-sm" : "text-sm"}>
                {t.title}
              </span>
              {t.dueDate ? (
                <span className="text-xs text-zinc-400">
                  {new Date(t.dueDate).toLocaleDateString()}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
