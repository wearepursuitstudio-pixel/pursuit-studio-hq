"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export async function updateStudio(formData: FormData) {
  const session = await auth();
  const studioId = session?.user?.studioId;
  if (!studioId) throw new Error("Not signed in");

  const parsed = schema.safeParse({
    name: formData.get("name"),
    color: formData.get("color"),
  });
  if (!parsed.success) return;

  await prisma.studio.update({
    where: { id: studioId },
    data: { name: parsed.data.name, color: parsed.data.color },
  });
  revalidatePath("/settings");
  revalidatePath("/dashboard");
}
