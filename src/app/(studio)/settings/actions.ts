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

const studioSettingsSchema = z.object({
  name: z.string().trim().min(1).max(80),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  currency: z.string().regex(/^[A-Z]{3}$/),
});

export async function saveStudioSettings(input: {
  name: string;
  color: string;
  currency: string;
}): Promise<{ ok: boolean; error?: string }> {
  const session = await auth();
  const studioId = session?.user?.studioId;
  if (!studioId) return { ok: false, error: "Not signed in" };

  const parsed = studioSettingsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the values and try again." };

  await prisma.studio.update({
    where: { id: studioId },
    data: {
      name: parsed.data.name,
      color: parsed.data.color,
      currency: parsed.data.currency,
    },
  });
  revalidatePath("/", "layout");
  return { ok: true };
}
