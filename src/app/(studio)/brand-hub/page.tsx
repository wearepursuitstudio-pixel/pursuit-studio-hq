import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { normalizeBrandHubData } from "@/lib/brand-hub";
import { BrandHubViewer } from "@/components/brand-hub-viewer";

export const dynamic = "force-dynamic";

export default async function BrandHubPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;
  const hub = await prisma.brandHub.findFirst({
    where: { studioId },
    orderBy: { createdAt: "asc" },
    include: { client: true },
  });
  if (!hub) notFound();

  const data = normalizeBrandHubData(hub.data);
  return (
    <section className="flex-1 flex overflow-hidden relative">
      <BrandHubViewer
        brandName={data.brandName || hub.client.name.toUpperCase()}
        data={data}
        updatedLabel={data.updatedLabel}
      />
    </section>
  );
}
