"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { normalizePhases, type ProcessPhase } from "@/lib/process";
import type { Prisma } from "@prisma/client";

async function studioId() {
  const session = await auth();
  const id = session?.user?.studioId as string | undefined;
  if (!id) throw new Error("Not signed in");
  return id;
}

export async function createProject(input: {
  name: string;
  clientId: string;
  templateId: string;
  status: string;
  timeline: string;
  team: string;
}) {
  const sid = await studioId();
  const name = input.name.trim();
  if (!name) return { ok: false as const, error: "Name is required." };
  const [client, template] = await Promise.all([
    prisma.client.findFirst({ where: { id: input.clientId, studioId: sid } }),
    prisma.processTemplate.findFirst({ where: { id: input.templateId, studioId: sid } }),
  ]);
  if (!client || !template) return { ok: false as const, error: "Pick a client and template." };
  const team = input.team
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const project = await prisma.project.create({
    data: {
      name,
      clientId: client.id,
      studioId: sid,
      templateId: template.id,
      templateName: template.name,
      status: input.status || "Active",
      timeline: input.timeline.trim() || "TBD",
      team: team.length ? team : ["Gum"],
      assignedToMe: true,
      phases: template.phases as Prisma.InputJsonValue,
    },
  });
  revalidatePath("/", "layout");
  revalidatePath("/process");
  return { ok: true as const, id: project.id };
}

export async function updateProjectStatus(projectId: string, status: string) {
  const sid = await studioId();
  const project = await prisma.project.findFirst({ where: { id: projectId, studioId: sid } });
  if (!project) return;
  await prisma.project.update({ where: { id: project.id }, data: { status } });
  revalidatePath("/process");
  revalidatePath(`/process/${project.id}`);
}

export async function saveProjectPhases(projectId: string, phases: ProcessPhase[]) {
  const sid = await studioId();
  const project = await prisma.project.findFirst({ where: { id: projectId, studioId: sid } });
  if (!project) return;
  await prisma.project.update({
    where: { id: project.id },
    data: { phases: phases as unknown as Prisma.InputJsonValue },
  });
  revalidatePath("/process");
  revalidatePath(`/process/${project.id}`);
  revalidatePath("/overview");
  revalidatePath("/home");
}

export async function resetProjectPhases(projectId: string) {
  const sid = await studioId();
  const project = await prisma.project.findFirst({ where: { id: projectId, studioId: sid } });
  if (!project) return;
  const template = project.templateId
    ? await prisma.processTemplate.findFirst({
        where: { id: project.templateId, studioId: sid },
      })
    : await prisma.processTemplate.findFirst({
        where: { studioId: sid, isDefault: true },
      });
  if (!template) return;
  const phases = normalizePhases(template.phases);
  await prisma.project.update({
    where: { id: project.id },
    data: { phases: phases as unknown as Prisma.InputJsonValue },
  });
  revalidatePath("/process");
  revalidatePath(`/process/${project.id}`);
}
