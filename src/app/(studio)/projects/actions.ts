"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const projectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  clientId: z.string().min(1),
  startDate: z.string().optional(),
  dueDate: z.string().optional(),
});

export async function createProject(formData: FormData) {
  const session = await auth();
  const studioId = session?.user?.studioId;
  if (!studioId) throw new Error("Not signed in");

  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    clientId: formData.get("clientId"),
    startDate: formData.get("startDate") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  });
  if (!parsed.success) return;

  const client = await prisma.client.findFirst({
    where: { id: parsed.data.clientId, studioId },
  });
  if (!client) return;

  await prisma.project.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      clientId: client.id,
      studioId,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : null,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
    },
  });
  revalidatePath("/projects");
  revalidatePath("/dashboard");
}

const taskSchema = z.object({
  title: z.string().min(1),
  projectId: z.string().min(1),
  dueDate: z.string().optional(),
});

export async function createTask(formData: FormData) {
  const session = await auth();
  const studioId = session?.user?.studioId;
  if (!studioId) throw new Error("Not signed in");

  const parsed = taskSchema.safeParse({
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
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
    },
  });
  revalidatePath(`/projects/${project.id}`);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function toggleTask(formData: FormData) {
  const session = await auth();
  const studioId = session?.user?.studioId;
  if (!studioId) throw new Error("Not signed in");

  const id = String(formData.get("id"));
  const task = await prisma.task.findFirst({
    where: { id, project: { studioId } },
  });
  if (!task) return;
  await prisma.task.update({
    where: { id },
    data: { status: task.status === "DONE" ? "TODO" : "DONE" },
  });
  revalidatePath(`/projects/${task.projectId}`);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}
