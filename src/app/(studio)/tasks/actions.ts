"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const schema = z.object({
  title: z.string().min(1),
  projectId: z.string().min(1),
  dueDate: z.string().optional(),
});

export async function createTaskFromBoard(formData: FormData) {
  const session = await auth();
  const studioId = session?.user?.studioId;
  const userId = session?.user?.id;
  if (!studioId) throw new Error("Not signed in");

  const parsed = schema.safeParse({
    title: formData.get("title"),
    projectId: formData.get("projectId"),
    dueDate: formData.get("dueDate") || undefined,
  });
  if (!parsed.success) return;

  const project = await prisma.project.findFirst({
    where: { id: parsed.data.projectId, studioId },
  });
  if (!project) return;

  await prisma.task.create({
    data: {
      title: parsed.data.title,
      projectId: project.id,
      status: "TODO",
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      assigneeId: userId ?? null,
    },
  });
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  revalidatePath(`/projects/${project.id}`);
}

const STATUSES = ["TODO", "DOING", "DONE"] as const;

export async function moveTask(id: string, status: (typeof STATUSES)[number]) {
  const session = await auth();
  const studioId = session?.user?.studioId;
  if (!studioId) throw new Error("Not signed in");
  if (!STATUSES.includes(status)) return;

  const task = await prisma.task.findFirst({
    where: { id, project: { studioId } },
  });
  if (!task) return;

  await prisma.task.update({
    where: { id },
    data: { status },
  });
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  revalidatePath(`/projects/${task.projectId}`);
}
