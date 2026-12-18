"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  contact: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  notes: z.string().optional(),
});

export async function createClient(formData: FormData) {
  const session = await auth();
  const studioId = session?.user?.studioId;
  if (!studioId) throw new Error("Not signed in");

  const parsed = schema.safeParse({
    name: formData.get("name"),
    contact: formData.get("contact") || undefined,
    email: formData.get("email") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return;

  await prisma.client.create({
    data: {
      name: parsed.data.name,
      contact: parsed.data.contact,
      email: parsed.data.email || null,
      notes: parsed.data.notes,
      studioId,
    },
  });
  revalidatePath("/clients");
  revalidatePath("/dashboard");
}
