import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getActiveClientId } from "@/lib/context";
import { normalizePhases, projectProgress } from "@/lib/process";
import { ClientSettingsView } from "@/components/client-settings";

export const dynamic = "force-dynamic";

export default async function ClientSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string | string[] }>;
}) {
  const { invite } = await searchParams;
  const session = await auth();
  const studioId = session!.user.studioId as string;
  const activeClientId = await getActiveClientId();
  if (!activeClientId) redirect("/home");

  const client = await prisma.client.findFirst({
    where: { id: activeClientId, studioId },
    include: {
      people: { orderBy: { createdAt: "asc" } },
      projects: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!client) redirect("/home");

  const sinceLabel = client.since.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <ClientSettingsView
      client={{
        id: client.id,
        name: client.name,
        glyph: client.glyph,
        color: client.color,
        textColor: client.textColor,
        sinceLabel,
        helperEnabled: client.helperEnabled,
        language: client.language,
      }}
      people={client.people.map((p) => ({ id: p.id, name: p.name, email: p.email }))}
      projects={client.projects.map((p) => ({
        id: p.id,
        name: p.name,
        status: p.status,
        pct: projectProgress(normalizePhases(p.phases)).pct,
      }))}
      autoFocusInvite={invite === "1"}
    />
  );
}
