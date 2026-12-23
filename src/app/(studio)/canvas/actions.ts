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

export async function addSticky() {
  const sid = await studioId();
  const count = await prisma.sticky.count({ where: { studioId: sid } });
  await prisma.sticky.create({
    data: {
      text: "New studio note — double-check export specs.",
      position: count,
      studioId: sid,
    },
  });
  revalidatePath("/canvas");
}

export async function updateSticky(id: string, text: string) {
  const sid = await studioId();
  const sticky = await prisma.sticky.findFirst({ where: { id, studioId: sid } });
  if (!sticky) return;
  await prisma.sticky.update({ where: { id: sticky.id }, data: { text } });
  revalidatePath("/canvas");
}
