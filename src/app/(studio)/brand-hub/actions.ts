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

export async function publishBrandHub(hubId: string) {
  const sid = await studioId();
  const hub = await prisma.brandHub.findFirst({ where: { id: hubId, studioId: sid } });
  if (!hub) return { ok: false as const };
  await prisma.brandHub.update({
    where: { id: hub.id },
    data: { status: "PUBLISHED", pendingChanges: 0 },
  });
  revalidatePath("/", "layout");
  revalidatePath("/brand-hub");
  revalidatePath(`/brand-hub/${hub.slug}`);
  return { ok: true as const, changes: 0 };
}
