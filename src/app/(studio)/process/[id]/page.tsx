import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/project-detail";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const studioId = session!.user.studioId as string;
  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: { id, studioId },
    include: { client: true },
  });
  if (!project) notFound();

  return (
    <ProjectDetail
      project={{
        id: project.id,
        name: project.name,
        status: project.status,
        phases: project.phases,
      }}
    />
  );
}
