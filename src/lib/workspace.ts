import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const WORKSPACE_COOKIE = "ps_workspace";

/** The client workspace chosen in the WorkSpace pane, or null for the whole studio. */
export async function getActiveClient(studioId: string) {
  const store = await cookies();
  const clientId = store.get(WORKSPACE_COOKIE)?.value;
  if (!clientId) return null;
  return prisma.client.findFirst({ where: { id: clientId, studioId } });
}
