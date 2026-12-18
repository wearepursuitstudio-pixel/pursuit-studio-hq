import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { parseBrandContent } from "@/lib/brand-hub";
import { BrandHubEditor } from "@/components/brand-hub-editor";

export default async function BrandHubEditorPage() {
  const session = await auth();
  const studioId = session?.user?.studioId as string;

  const hub = await prisma.brandHub.findFirst({
    where: { studioId },
    orderBy: { createdAt: "asc" },
    include: {
      client: true,
      sections: { orderBy: { position: "asc" } },
    },
  });
  if (!hub) notFound();

  const updatedLabel = hub.updatedAt.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  return (
    <BrandHubEditor
      hub={{
        id: hub.id,
        title: hub.title,
        slug: hub.slug,
        status: hub.status,
        coverImageUrl: hub.coverImageUrl,
        updatedLabel,
      }}
      clientName={hub.client.name}
      sections={hub.sections.map((section) => ({
        id: section.id,
        kind: section.kind,
        title: section.title,
        content: parseBrandContent(section.kind, section.content),
      }))}
    />
  );
}
