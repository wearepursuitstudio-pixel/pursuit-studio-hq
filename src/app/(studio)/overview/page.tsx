import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getActiveClientId } from "@/lib/context";
import { normalizePhases, projectProgress } from "@/lib/process";
import { ClientRoomOverview } from "@/components/client-room-overview";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;
  const activeClientId = await getActiveClientId();
  if (!activeClientId) redirect("/home");

  const client = await prisma.client.findFirst({
    where: { id: activeClientId, studioId },
    include: {
      projects: { orderBy: { createdAt: "asc" } },
      invoices: { orderBy: { createdAt: "asc" } },
      requests: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!client) redirect("/home");

  return (
    <ClientRoomOverview
      client={{
        id: client.id,
        name: client.name,
        glyph: client.glyph,
        color: client.color,
        textColor: client.textColor,
      }}
      projects={client.projects.map((p) => {
        const phases = normalizePhases(p.phases);
        const tasks = phases.flatMap((ph) => ph.items.flatMap((it) => it.tasks));
        const prog = projectProgress(phases);
        return {
          id: p.id,
          name: p.name,
          timeline: p.timeline,
          status: p.status,
          pct: prog.pct,
          tasks: tasks.map((t) => ({ id: t.id, title: t.title, completed: t.completed })),
        };
      })}
      invoices={client.invoices.map((i) => ({
        id: i.id,
        code: i.code,
        due: i.due,
        amount: i.amount,
        status: i.status,
      }))}
      requests={client.requests.map((r) => ({
        id: r.id,
        title: r.title,
        priority: r.priority,
        status: r.status,
      }))}
    />
  );
}
