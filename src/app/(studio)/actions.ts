"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ACTIVE_CLIENT_COOKIE, CLIENT_VIEW_COOKIE } from "@/lib/context";
import type { Prisma } from "@prisma/client";

async function studioId() {
  const session = await auth();
  const id = session?.user?.studioId as string | undefined;
  if (!id) throw new Error("Not signed in");
  return id;
}

export async function selectClient(
  clientId: string,
  target: "overview" | "client-settings" | "client-settings-invite" = "overview",
) {
  const sid = await studioId();
  const client = await prisma.client.findFirst({ where: { id: clientId, studioId: sid } });
  if (!client) return;
  const store = await cookies();
  store.set(ACTIVE_CLIENT_COOKIE, clientId, { path: "/" });
  store.set(CLIENT_VIEW_COOKIE, "0", { path: "/" });
  revalidatePath("/", "layout");
  const destination =
    target === "client-settings"
      ? "/client-settings"
      : target === "client-settings-invite"
        ? "/client-settings?invite=1"
        : "/overview";
  redirect(destination);
}

export async function exitClientRoom() {
  const store = await cookies();
  store.delete(ACTIVE_CLIENT_COOKIE);
  store.delete(CLIENT_VIEW_COOKIE);
  revalidatePath("/", "layout");
  redirect("/home");
}

export async function toggleViewAsClient() {
  const store = await cookies();
  const on = store.get(CLIENT_VIEW_COOKIE)?.value === "1";
  store.set(CLIENT_VIEW_COOKIE, on ? "0" : "1", { path: "/" });
  revalidatePath("/", "layout");
}

export async function updateNavVisibility(target: "studio" | "client", key: string, value: boolean) {
  const sid = await studioId();
  if (target === "studio") {
    const studio = await prisma.studio.findUnique({ where: { id: sid } });
    const nav = { ...((studio?.studioNav as Record<string, boolean>) ?? {}), [key]: value };
    await prisma.studio.update({ where: { id: sid }, data: { studioNav: nav } });
  } else {
    const store = await cookies();
    const clientId = store.get(ACTIVE_CLIENT_COOKIE)?.value;
    if (!clientId) return;
    const client = await prisma.client.findFirst({ where: { id: clientId, studioId: sid } });
    if (!client) return;
    const nav = { ...((client.nav as Record<string, boolean>) ?? {}), [key]: value };
    await prisma.client.update({ where: { id: client.id }, data: { nav } });
  }
  revalidatePath("/", "layout");
}

export async function createClientRoom(input: { name: string; process: string; fee: number }) {
  const sid = await studioId();
  const name = input.name.trim();
  if (!name) return { ok: false as const, error: "Name is required." };
  const palette = [
    { color: "#FC3E1C", textColor: "#FFFFFF" },
    { color: "#14B8A6", textColor: "#FFFFFF" },
    { color: "#8B5CF6", textColor: "#FFFFFF" },
    { color: "#F59E0B", textColor: "#09090B" },
    { color: "#3B82F6", textColor: "#FFFFFF" },
    { color: "#EC4899", textColor: "#FFFFFF" },
  ];
  const pick = palette[Math.floor(Math.random() * palette.length)];
  const glyph =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "C";
  const client = await prisma.client.create({
    data: {
      name,
      glyph,
      process: input.process || "Brand identity",
      fee: Number.isFinite(input.fee) ? input.fee : 0,
      color: pick.color,
      textColor: pick.textColor,
      studioId: sid,
      since: new Date(),
    },
  });
  revalidatePath("/", "layout");
  return { ok: true as const, id: client.id };
}

export async function updateCurrency(currency: string) {
  const sid = await studioId();
  await prisma.studio.update({ where: { id: sid }, data: { currency } });
  revalidatePath("/", "layout");
}

export async function updateProcessTemplate(
  id: string,
  data: { name?: string; pricing?: string; notes?: string },
) {
  const sid = await studioId();
  const tpl = await prisma.processTemplate.findFirst({ where: { id, studioId: sid } });
  if (!tpl) return;
  await prisma.processTemplate.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.pricing !== undefined ? { pricing: data.pricing } : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
    },
  });
  revalidatePath("/", "layout");
}

export async function createProcessTemplate() {
  const sid = await studioId();
  const count = await prisma.processTemplate.count({ where: { studioId: sid } });
  const now = Date.now();
  await prisma.processTemplate.create({
    data: {
      name: "Special project",
      pricing: "£2,500",
      notes: "Custom scope and milestones.",
      position: count,
      studioId: sid,
      phases: [
        {
          id: `sp-${now}`,
          name: "Kickoff",
          length: "1 week",
          items: [
            {
              id: `si-${now}`,
              title: "Brief",
              tasks: [
                { id: `st-${now}`, title: "Align on goals", completed: false, subtasks: [] },
              ],
            },
          ],
        },
      ],
    },
  });
  revalidatePath("/", "layout");
}

export async function createRole(name: string) {
  const sid = await studioId();
  const clean = name.trim();
  if (!clean) return;
  const count = await prisma.studioRole.count({ where: { studioId: sid } });
  await prisma.studioRole.create({
    data: { name: clean, sub: "No one yet", locked: false, position: count, studioId: sid },
  });
  revalidatePath("/", "layout");
}

export async function deleteRole(id: string) {
  const sid = await studioId();
  const role = await prisma.studioRole.findFirst({ where: { id, studioId: sid } });
  if (!role || role.locked || role.name === "Owner") return;
  await prisma.studioRole.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function updateRolePerms(
  id: string,
  input: { everyClient?: boolean; brandHub?: string },
) {
  const sid = await studioId();
  const role = await prisma.studioRole.findFirst({ where: { id, studioId: sid } });
  if (!role) return;
  const perms = {
    ...((role.perms as Record<string, unknown> | null) ?? { everyClient: true, brandHub: "Edit" }),
    ...input,
  } as Prisma.InputJsonValue;
  await prisma.studioRole.update({ where: { id }, data: { perms } });
  revalidatePath("/", "layout");
}
