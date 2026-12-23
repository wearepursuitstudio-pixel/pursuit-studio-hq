import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { normalizePhases, normalizeTeam, projectProgress } from "@/lib/process";
import { ProjectsOverview } from "@/components/projects-overview";

export const dynamic = "force-dynamic";

export default async function ProcessPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;

  const [projects, clients] = await Promise.all([
    prisma.project.findMany({
      where: { studioId },
      orderBy: { createdAt: "desc" },
      include: { client: true },
    }),
    prisma.client.findMany({
      where: { studioId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <ProjectsOverview
      projects={projects.map((p) => {
        const phases = normalizePhases(p.phases);
        const prog = projectProgress(phases);
        return {
          id: p.id,
          name: p.name,
          clientId: p.clientId,
          clientName: p.client.name,
          clientColor: p.client.color,
          clientTextColor: p.client.textColor,
          clientGlyph: p.client.glyph,
          templateName: p.templateName,
          status: p.status,
          timeline: p.timeline,
          team: normalizeTeam(p.team),
          assignedToMe: p.assignedToMe,
          phasesCount: phases.length,
          pct: prog.pct,
          done: prog.done,
          total: prog.total,
        };
      })}
      clients={clients}
    />
  );
}
