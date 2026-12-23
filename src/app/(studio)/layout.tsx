import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getActiveClientId, getViewAsClient } from "@/lib/context";
import { StudioShell } from "@/components/studio-shell";
import { normalizePhases } from "@/lib/process";
import type { ShellClient, ShellHub, ShellMember, ShellRole, ShellStudio, ShellTemplate } from "@/lib/shell";

export const dynamic = "force-dynamic";

export default async function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const studioId = session.user.studioId as string;

  const [clients, studio, members, roles, templates, hub, activeClientId, viewAsClientRaw, taskCount, projectCount] =
    await Promise.all([
      prisma.client.findMany({
        where: { studioId },
        orderBy: { createdAt: "asc" },
        include: {
          _count: {
            select: { kanbanTasks: { where: { status: { not: "done" } } } },
          },
        },
      }),
      prisma.studio.findUnique({ where: { id: studioId } }),
      prisma.user.findMany({
        where: { studioId },
        orderBy: { createdAt: "asc" },
        select: { id: true, name: true, email: true, role: true },
      }),
      prisma.studioRole.findMany({ where: { studioId }, orderBy: { position: "asc" } }),
      prisma.processTemplate.findMany({ where: { studioId }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] }),
      prisma.brandHub.findFirst({ where: { studioId }, orderBy: { createdAt: "asc" } }),
      getActiveClientId(),
      getViewAsClient(),
      prisma.kanbanTask.count({ where: { studioId, status: { not: "done" } } }),
      prisma.project.count({ where: { studioId } }),
    ]);

  if (!studio) redirect("/login");

  const shellClients: ShellClient[] = clients.map((c) => ({
    id: c.id,
    name: c.name,
    glyph: c.glyph,
    color: c.color,
    textColor: c.textColor,
    process: c.process,
    fee: c.fee,
    open: c._count.kanbanTasks,
    nav: (c.nav as Record<string, boolean> | null) ?? null,
  }));

  const activeClient = shellClients.find((c) => c.id === activeClientId) ?? null;
  if (activeClientId && !activeClient) {
    // Stale cookie; the pages will fall back to studio HQ.
  }
  const viewAsClient = Boolean(activeClient) && viewAsClientRaw;

  const shellStudio: ShellStudio = {
    id: studio.id,
    name: studio.name,
    currency: studio.currency,
    appearanceMode: studio.appearanceMode,
    hue: studio.hue,
    intensity: studio.intensity,
    trackTime: studio.trackTime,
    ownerRole: studio.ownerRole,
    studioNav: (studio.studioNav as Record<string, boolean> | null) ?? null,
    rolePerms: (studio.rolePerms as { everyClient?: boolean; brandHub?: string } | null) ?? null,
  };

  const shellMembers: ShellMember[] = members.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    role: m.role,
  }));

  const shellRoles: ShellRole[] = roles.map((r) => ({
    id: r.id,
    name: r.name,
    sub: r.sub,
    locked: r.locked,
    perms: (r.perms as { everyClient?: boolean; brandHub?: string } | null) ?? null,
  }));

  const shellTemplates: ShellTemplate[] = templates.map((t) => ({
    id: t.id,
    name: t.name,
    pricing: t.pricing,
    notes: t.notes,
    phasesCount: normalizePhases(t.phases).length,
  }));

  const shellHub: ShellHub | null = hub
    ? { id: hub.id, slug: hub.slug, status: hub.status, pendingChanges: hub.pendingChanges }
    : null;

  return (
    <StudioShell
      studio={shellStudio}
      clients={shellClients}
      activeClient={activeClient}
      viewAsClient={viewAsClient}
      members={shellMembers}
      roles={shellRoles}
      templates={shellTemplates}
      hub={shellHub}
      taskCount={taskCount}
      projectCount={projectCount}
    >
      {children}
    </StudioShell>
  );
}
