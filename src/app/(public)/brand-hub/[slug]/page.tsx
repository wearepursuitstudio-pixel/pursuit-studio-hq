import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseBrandContent } from "@/lib/brand-hub";
import { BrandHubView } from "@/components/brand-hub-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hub = await prisma.brandHub.findUnique({
    where: { slug },
    include: { client: true },
  });
  if (!hub || hub.status !== "PUBLISHED") {
    return { title: "Brand Hub" };
  }
  return {
    title: `${hub.client.name} Brand Hub`,
    description: `${hub.client.name} brand guidelines, colours, logos and assets.`,
  };
}

export default async function PublicBrandHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hub = await prisma.brandHub.findUnique({
    where: { slug },
    include: {
      client: true,
      studio: true,
      sections: { orderBy: { position: "asc" } },
    },
  });
  if (!hub || hub.status !== "PUBLISHED") notFound();

  const updatedLabel = hub.updatedAt.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  return (
    <BrandHubView
      slug={hub.slug}
      title={hub.title}
      status={hub.status}
      clientName={hub.client.name}
      studioName={hub.studio.name}
      updatedLabel={updatedLabel}
      sections={hub.sections.map((section) => ({
        id: section.id,
        kind: section.kind,
        title: section.title,
        content: parseBrandContent(section.kind, section.content),
      }))}
    />
  );
}
