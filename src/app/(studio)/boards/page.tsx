import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { BoardsView } from "@/components/boards-view";

export const dynamic = "force-dynamic";

export default async function BoardsPage() {
  const session = await auth();
  const studioId = session!.user.studioId as string;
  const boards = await prisma.board.findMany({
    where: { studioId },
    orderBy: { createdAt: "asc" },
  });
  return (
    <BoardsView
      boards={boards.map((b) => ({
        id: b.id,
        title: b.title,
        type: b.type,
        description: b.description,
      }))}
    />
  );
}
