"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { WORKSPACE_COOKIE } from "@/lib/workspace";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function setWorkspace(formData: FormData) {
  const session = await auth();
  const studioId = session?.user?.studioId;
  if (!studioId) throw new Error("Not signed in");

  const clientId = String(formData.get("clientId") ?? "");
  const store = await cookies();

  if (!clientId) {
    store.delete(WORKSPACE_COOKIE);
  } else {
    const client = await prisma.client.findFirst({
      where: { id: clientId, studioId },
    });
    if (!client) return;
    store.set(WORKSPACE_COOKIE, client.id, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  revalidatePath("/", "layout");
}
