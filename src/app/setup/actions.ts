"use server";

import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";

const schema = z.object({
  studioName: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
});

export async function setupStudio(formData: FormData) {
  const count = await prisma.user.count();
  if (count > 0) {
    redirect("/login");
  }

  const parsed = schema.safeParse({
    studioName: formData.get("studioName"),
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  await prisma.studio.create({
    data: {
      name: parsed.data.studioName,
      color: "#FC3E1C",
      currency: "ZAR",
      users: {
        create: {
          name: parsed.data.name,
          email: parsed.data.email,
          passwordHash,
          role: "OWNER",
        },
      },
    },
  });

  redirect("/login");
}
