import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ArtifactsView } from "@/components/artifacts-view";

export const dynamic = "force-dynamic";

export default async function ArtifactsPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;
  const artifacts = await prisma.artifact.findMany({
    where: { studioId },
    orderBy: { position: "asc" },
  });
  return (
    <ArtifactsView
      artifacts={artifacts.map((a) => ({
        id: a.id,
        title: a.title,
        badge: a.badge,
        description: a.description,
        content: a.content,
      }))}
    />
  );
}
