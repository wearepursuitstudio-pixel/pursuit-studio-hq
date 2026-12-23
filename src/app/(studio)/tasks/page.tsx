import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { TasksBoard } from "@/components/tasks-board";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;

  const [tasks, clients] = await Promise.all([
    prisma.kanbanTask.findMany({
      where: { studioId },
      orderBy: { position: "asc" },
      include: { client: { select: { name: true } } },
    }),
    prisma.client.findMany({ where: { studioId }, orderBy: { createdAt: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <TasksBoard
      tasks={tasks.map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        clientId: t.clientId,
        clientName: t.client?.name ?? "Studio",
        due: t.due,
        dueUrgent: t.dueUrgent,
        mine: t.mine,
        created: t.created,
      }))}
      clients={clients}
    />
  );
}
