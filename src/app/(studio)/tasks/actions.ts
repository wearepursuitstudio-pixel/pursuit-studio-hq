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

export async function createKanbanTask(input: {
  title: string;
  status: string;
  clientId: string | null;
  due: string;
}) {
  const sid = await studioId();
  const title = input.title.trim();
  if (!title) return { ok: false as const };
  let clientId: string | null = null;
  if (input.clientId) {
    const client = await prisma.client.findFirst({
      where: { id: input.clientId, studioId: sid },
      select: { id: true },
    });
    clientId = client?.id ?? null;
  }
  const count = await prisma.kanbanTask.count({ where: { studioId: sid } });
  await prisma.kanbanTask.create({
    data: {
      title,
      status: ["todo", "doing", "done"].includes(input.status) ? input.status : "todo",
      clientId,
      due: input.due.trim() || "Next week",
      dueUrgent: false,
      mine: true,
      created: "23 Dec",
      position: count,
      studioId: sid,
    },
  });
  revalidatePath("/", "layout");
  revalidatePath("/tasks");
  revalidatePath("/home");
  return { ok: true as const };
}

export async function cycleKanbanTask(taskId: string) {
  const sid = await studioId();
  const task = await prisma.kanbanTask.findFirst({ where: { id: taskId, studioId: sid } });
  if (!task) return;
  const next = task.status === "todo" ? "doing" : task.status === "doing" ? "done" : "todo";
  await prisma.kanbanTask.update({ where: { id: task.id }, data: { status: next } });
  revalidatePath("/", "layout");
  revalidatePath("/tasks");
  revalidatePath("/home");
}
