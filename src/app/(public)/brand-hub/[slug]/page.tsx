import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { normalizeBrandHubData } from "@/lib/brand-hub";
import { BrandHubViewer } from "@/components/brand-hub-viewer";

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
    include: { client: true },
  });
  if (!hub || hub.status !== "PUBLISHED") notFound();

  const data = normalizeBrandHubData(hub.data);
  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: "var(--hub-canvas-bg)" }}>
      <BrandHubViewer
        brandName={data.brandName || hub.client.name.toUpperCase()}
        data={data}
        updatedLabel={data.updatedLabel}
      />
    </div>
  );
}
