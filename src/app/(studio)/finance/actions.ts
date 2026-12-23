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

export async function createInvoice(input: {
  clientId: string;
  description: string;
  amount: number;
  due: string;
}) {
  const sid = await studioId();
  const client = await prisma.client.findFirst({ where: { id: input.clientId, studioId: sid } });
  if (!client) return { ok: false as const };
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false as const };
  const total = await prisma.invoice.count();
  let code = `INV-2026-${String(47 + total).padStart(3, "0")}`;
  while (await prisma.invoice.findUnique({ where: { code } })) {
    code = `INV-2026-${String(48 + Math.floor(Math.random() * 900)).padStart(3, "0")}`;
  }
  await prisma.invoice.create({
    data: {
      code,
      description: input.description.trim() || "Retainer",
      clientId: client.id,
      due: input.due.trim() || "Due 30 Dec",
      amount,
      status: "Pending",
      studioId: sid,
    },
  });
  revalidatePath("/finance");
  revalidatePath("/overview");
  revalidatePath("/home");
  return { ok: true as const, code };
}
