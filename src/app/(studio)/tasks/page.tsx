import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getActiveClient } from "@/lib/workspace";
import type { Prisma, TaskStatus } from "@prisma/client";
import { createTaskFromBoard } from "./actions";
import { TaskBoard, type BoardTask } from "@/components/task-board";

type DbTask = Prisma.TaskGetPayload<{
  include: { project: { include: { client: true } }; assignee: true };
}>;

const inputCls =
  "w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm";

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function dueMeta(due: Date | null): Pick<BoardTask, "dueLabel" | "dueTone"> {
  if (!due) return { dueLabel: null, dueTone: null };
  const diff = Math.round(
    (startOfDay(due).getTime() - startOfDay(new Date()).getTime()) / 86400000,
  );
  let label: string;
  if (diff === 0) label = "Today";
  else if (diff === 1) label = "Tomorrow";
  else if (diff > 1 && diff < 7)
    label = due.toLocaleDateString("en-GB", { weekday: "short" });
  else label = due.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  let tone: BoardTask["dueTone"] = "normal";
  if (diff < 0) tone = "overdue";
  else if (diff <= 1) tone = "urgent";
  return { dueLabel: label, dueTone: tone };
}

function sortTasks(a: DbTask, b: DbTask) {
  if (a.dueDate && b.dueDate) return a.dueDate.getTime() - b.dueDate.getTime();
  if (a.dueDate) return -1;
  if (b.dueDate) return 1;
  return a.createdAt.getTime() - b.createdAt.getTime();
}

export default async function TasksPage() {
  const session = await auth();
  const studioId = session?.user?.studioId as string;
  const currentUserId = session?.user?.id as string;
  const currentUserName =
    session?.user?.name || session?.user?.email || "Me";

  const workspace = await getActiveClient(studioId);
  const projectWhere = {
    studioId,
    ...(workspace ? { clientId: workspace.id } : {}),
  };

  const [tasks, projects, clients] = await Promise.all([
    prisma.task.findMany({
      where: { project: projectWhere },
      include: { project: { include: { client: true } }, assignee: true },
    }),
    prisma.project.findMany({
      where: projectWhere,
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.client.findMany({
      where: { studioId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const byStatus: Record<TaskStatus, DbTask[]> = { TODO: [], DOING: [], DONE: [] };
  for (const t of tasks) byStatus[t.status].push(t);
  for (const key of Object.keys(byStatus) as TaskStatus[]) {
    byStatus[key].sort(sortTasks);
  }

  const boardTasks: BoardTask[] = (["TODO", "DOING", "DONE"] as TaskStatus[]).flatMap(
    (status) =>
      byStatus[status].map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        projectName: t.project.name,
        clientName: t.project.client.name,
        assigneeId: t.assigneeId,
        assigneeName: t.assignee?.name ?? null,
        createdLabel: t.createdAt.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        }),
        ...dueMeta(t.dueDate),
      })),
  );

  return (
    <div className="flex min-h-screen flex-col bg-canvas dotted-bg">
      {/* Tier 1: title + primary action */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-black/10 dark:border-white/10 px-6">
        <div className="flex items-center gap-2">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-zinc-400"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M7 9h10M7 13h10M7 17h6" />
          </svg>
          <h1 className="text-base font-semibold tracking-tight">Tasks</h1>
        </div>

        <details className="relative">
          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer select-none rounded-lg bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 dark:bg-white dark:text-zinc-900">
            + New task
          </summary>
          <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 p-4 shadow-xl">
            {projects.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Create a project first, then add tasks to it.
              </p>
            ) : (
              <form action={createTaskFromBoard} className="space-y-3">
                <input
                  name="title"
                  placeholder="Task title *"
                  required
                  className={inputCls}
                />
                <select
                  name="projectId"
                  required
                  defaultValue={projects.length === 1 ? projects[0].id : ""}
                  className={inputCls}
                >
                  <option value="" disabled>
                    Select project *
                  </option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <input
                  name="dueDate"
                  type="date"
                  aria-label="Due date"
                  className={inputCls}
                />
                <button
                  type="submit"
                  className="w-full rounded-md bg-[var(--brand,#FC3E1C)] px-4 py-2 text-sm text-white"
                >
                  Add task
                </button>
              </form>
            )}
          </div>
        </details>
      </header>

      <TaskBoard
        tasks={boardTasks}
        clients={clients}
        activeClientId={workspace?.id ?? null}
        currentUserId={currentUserId}
        currentUserName={currentUserName}
      />
    </div>
  );
}
