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

export async function createCalendarEvent(input: {
  title: string;
  dayIndex: number;
  startHour: number;
  duration: number;
  theme: string;
}) {
  const sid = await studioId();
  const title = input.title.trim();
  if (!title) return { ok: false as const };
  await prisma.calendarEvent.create({
    data: {
      title,
      dayIndex: Math.min(6, Math.max(0, input.dayIndex)),
      startHour: input.startHour,
      duration: input.duration,
      timeText: "Scheduled",
      theme: input.theme || "rust",
      hidden: false,
      weekOffset: 0,
      studioId: sid,
    },
  });
  revalidatePath("/calendar");
  revalidatePath("/home");
  return { ok: true as const };
}
