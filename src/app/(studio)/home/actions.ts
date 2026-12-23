"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function studioId() {
  const session = await auth();
  const id = session?.user?.studioId as string | undefined;
  if (!id) throw new Error("Not signed in");
  return id;
}

export async function reviewClientRequest(requestId: string, decision: "Approved" | "Rejected") {
  const sid = await studioId();
  const request = await prisma.clientRequest.findFirst({
    where: { id: requestId, studioId: sid },
    include: { client: true },
  });
  if (!request) return;

  await prisma.clientRequest.update({
    where: { id: request.id },
    data: { status: decision },
  });

  if (decision === "Approved") {
    const count = await prisma.kanbanTask.count({ where: { studioId: sid } });
    await prisma.kanbanTask.create({
      data: {
        title: request.title,
        status: "todo",
        clientId: request.clientId,
        due: "Next week",
        dueUrgent: request.priority === "Urgent",
        mine: true,
        created: "23 Dec",
        position: count,
        studioId: sid,
      },
    });
  }
  revalidatePath("/", "layout");
  revalidatePath("/home");
  revalidatePath("/tasks");
}
