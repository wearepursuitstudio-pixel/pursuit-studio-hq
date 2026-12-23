import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { HomeHq } from "@/components/home-hq";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;

  const [clients, openProjects, pendingCount, invoices, tasks, events, requests] = await Promise.all([
    prisma.client.findMany({ where: { studioId }, orderBy: { createdAt: "asc" } }),
    prisma.project.count({ where: { studioId, status: { not: "Completed" } } }),
    prisma.clientRequest.count({ where: { studioId, status: "Pending" } }),
    prisma.invoice.findMany({ where: { studioId, status: { not: "Paid" } } }),
    prisma.kanbanTask.findMany({
      where: { studioId, status: { not: "done" } },
      orderBy: { position: "asc" },
      include: { client: { select: { name: true } } },
    }),
    prisma.calendarEvent.findMany({
      where: { studioId, hidden: false },
      orderBy: [{ dayIndex: "asc" }, { startHour: "asc" }],
    }),
    prisma.clientRequest.findMany({
      where: { studioId },
      orderBy: { createdAt: "desc" },
      include: { client: { select: { name: true } } },
    }),
  ]);

  const unpaid = invoices.reduce((sum, i) => sum + i.amount, 0);

  return (
    <HomeHq
      kpis={{
        clients: clients.length,
        openProjects,
        waiting: pendingCount,
        unpaid,
      }}
      tasks={tasks.slice(0, 3).map((t) => ({
        id: t.id,
        title: t.title,
        clientName: t.client?.name ?? "Studio",
      }))}
      events={events.slice(0, 3).map((e) => ({ id: e.id, title: e.title, timeText: e.timeText }))}
      requests={requests.map((r) => ({
        id: r.id,
        title: r.title,
        clientName: r.client.name,
        priority: r.priority,
        created: r.created,
        status: r.status,
      }))}
      clients={clients.map((c) => ({ id: c.id, name: c.name, process: c.process }))}
    />
  );
}
