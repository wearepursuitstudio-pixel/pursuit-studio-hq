"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { ACTIVE_CLIENT_COOKIE } from "@/lib/context";
import { normalizePhases } from "@/lib/process";
import type { Prisma } from "@prisma/client";

async function studioId() {
  const session = await auth();
  const id = session?.user?.studioId as string | undefined;
  if (!id) throw new Error("Not signed in");
  return id;
}

export async function approveMilestone(projectId: string) {
  const sid = await studioId();
  const project = await prisma.project.findFirst({ where: { id: projectId, studioId: sid } });
  if (!project) return { ok: false as const, message: "Project not found" };

  const phases = normalizePhases(project.phases);
  for (const phase of phases) {
    for (const item of phase.items) {
      const next = item.tasks.find((t) => !t.completed);
      if (next) {
        next.completed = true;
        await prisma.project.update({
          where: { id: project.id },
          data: { phases: phases as unknown as Prisma.InputJsonValue },
        });
        revalidatePath("/overview");
        revalidatePath("/process");
        revalidatePath(`/process/${project.id}`);
        return { ok: true as const, message: `Milestone approved: "${next.title}"` };
      }
    }
  }
  return { ok: false as const, message: "All milestones already completed" };
}

export async function payClientInvoices(clientId: string) {
  const sid = await studioId();
  const client = await prisma.client.findFirst({ where: { id: clientId, studioId: sid } });
  if (!client) return;
  await prisma.invoice.updateMany({
    where: { clientId: client.id, status: { not: "Paid" } },
    data: { status: "Paid" },
  });
  revalidatePath("/overview");
  revalidatePath("/finance");
  revalidatePath("/home");
}

export async function createClientRequest(input: {
  clientId: string;
  title: string;
  priority: string;
}) {
  const sid = await studioId();
  const title = input.title.trim();
  if (!title) return { ok: false as const };
  const client = await prisma.client.findFirst({ where: { id: input.clientId, studioId: sid } });
  if (!client) return { ok: false as const };
  await prisma.clientRequest.create({
    data: {
      title,
      priority: input.priority || "Normal",
      status: "Pending",
      created: "Just now",
      clientId: client.id,
      studioId: sid,
    },
  });
  revalidatePath("/overview");
  revalidatePath("/home");
  return { ok: true as const };
}

export async function currentClientId() {
  const store = await cookies();
  return store.get(ACTIVE_CLIENT_COOKIE)?.value ?? null;
}
