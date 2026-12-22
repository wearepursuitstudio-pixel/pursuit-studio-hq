import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { WorkspacePane } from "@/components/workspace-pane";
import { prisma } from "@/lib/prisma";
import { getActiveClient } from "@/lib/workspace";

export const dynamic = "force-dynamic";

export default async function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const studioId = session.user.studioId as string;

  const [clients, active, projects, studio, members] = await Promise.all([
    prisma.client.findMany({
      where: { studioId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    getActiveClient(studioId),
    prisma.project.findMany({
      where: { studioId },
      select: {
        clientId: true,
        _count: {
          select: { tasks: { where: { status: { not: "DONE" } } } },
        },
      },
    }),
    prisma.studio.findUnique({
      where: { id: studioId },
      select: { name: true, color: true, currency: true },
    }),
    prisma.user.findMany({
      where: { studioId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, role: true },
    }),
  ]);

  const openByClient = new Map<string, number>();
  for (const p of projects) {
    openByClient.set(
      p.clientId,
      (openByClient.get(p.clientId) ?? 0) + p._count.tasks,
    );
  }
  const railClients = clients.map((c) => ({
    ...c,
    open: openByClient.get(c.id) ?? 0,
  }));
  const totalOpen = railClients.reduce((sum, c) => sum + c.open, 0);

  return (
    <div className="flex h-screen overflow-hidden bg-canvas text-text-primary">
      <WorkspacePane
        clients={railClients}
        activeId={active?.id ?? null}
        totalOpen={totalOpen}
      />
      <Sidebar
        workspaceName={active?.name ?? null}
        user={{
          name: session.user.name ?? "",
          email: session.user.email ?? "",
          role: (session.user.role as string) ?? "",
        }}
        studio={studio ?? { name: "PursuitStudio", color: "#FC3E1C", currency: "ZAR" }}
        members={members}
      />
      <main className="flex-1 min-w-0 overflow-auto bg-canvas dotted-bg">{children}</main>
    </div>
  );
}
