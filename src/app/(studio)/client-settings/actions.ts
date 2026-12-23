"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { ACTIVE_CLIENT_COOKIE } from "@/lib/context";

async function studioId() {
  const session = await auth();
  const id = session?.user?.studioId as string | undefined;
  if (!id) throw new Error("Not signed in");
  return id;
}

async function activeClient(sid: string) {
  const store = await cookies();
  const clientId = store.get(ACTIVE_CLIENT_COOKIE)?.value;
  if (!clientId) return null;
  return prisma.client.findFirst({ where: { id: clientId, studioId: sid } });
}

export async function inviteClientPerson(name: string, email: string) {
  const sid = await studioId();
  const client = await activeClient(sid);
  if (!client) return { ok: false as const };
  const cleanName = name.trim();
  const cleanEmail = email.trim();
  if (!cleanName || !cleanEmail) return { ok: false as const };
  await prisma.clientPerson.create({
    data: { name: cleanName, email: cleanEmail, clientId: client.id },
  });
  revalidatePath("/client-settings");
  return { ok: true as const };
}

export async function updateClientSettings(input: {
  helperEnabled?: boolean;
  language?: string;
}) {
  const sid = await studioId();
  const client = await activeClient(sid);
  if (!client) return;
  await prisma.client.update({
    where: { id: client.id },
    data: {
      ...(input.helperEnabled !== undefined ? { helperEnabled: input.helperEnabled } : {}),
      ...(input.language !== undefined ? { language: input.language } : {}),
    },
  });
  revalidatePath("/client-settings");
}
