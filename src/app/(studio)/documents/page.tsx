import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { DocumentsView } from "@/components/documents-view";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;
  const docs = await prisma.document.findMany({
    where: { studioId },
    orderBy: { createdAt: "asc" },
  });
  return (
    <DocumentsView
      docs={docs.map((d) => ({
        id: d.id,
        title: d.title,
        description: d.description,
        content: d.content,
      }))}
    />
  );
}
