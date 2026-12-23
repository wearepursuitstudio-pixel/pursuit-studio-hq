import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { LibraryView } from "@/components/library-view";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;
  const items = await prisma.libraryItem.findMany({
    where: { studioId },
    orderBy: { position: "asc" },
  });
  return <LibraryView items={items.map((i) => ({ id: i.id, name: i.name, kind: i.kind }))} />;
}
