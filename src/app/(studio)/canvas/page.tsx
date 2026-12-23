import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { CanvasView } from "@/components/canvas-view";

export const dynamic = "force-dynamic";

export default async function CanvasPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;
  const stickies = await prisma.sticky.findMany({
    where: { studioId },
    orderBy: { position: "asc" },
  });
  return <CanvasView stickies={stickies.map((s) => ({ id: s.id, text: s.text }))} />;
}
