"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { BrandHubStatus, BrandSectionKind } from "@/lib/brand-hub";

export type SaveBrandHubSection = {
  id: string;
  kind: BrandSectionKind;
  title: string;
  content: unknown;
};

export type SaveBrandHubInput = {
  hubId: string;
  title: string;
  coverImageUrl: string;
  status: BrandHubStatus;
  sections: SaveBrandHubSection[];
};

export type SaveBrandHubResult =
  | { ok: true }
  | { ok: false; error: string };

export async function saveBrandHub(
  input: SaveBrandHubInput,
): Promise<SaveBrandHubResult> {
  const session = await auth();
  const studioId = session?.user?.studioId;
  if (!studioId) return { ok: false, error: "Not signed in." };

  const hub = await prisma.brandHub.findFirst({
    where: { id: input.hubId, studioId },
    include: { sections: true },
  });
  if (!hub) return { ok: false, error: "Brand hub not found." };

  const title = String(input.title ?? "").trim();
  if (!title) return { ok: false, error: "Hub title is required." };

  const status: BrandHubStatus =
    input.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  const coverImageUrl = String(input.coverImageUrl ?? "").trim() || null;

  // Only update sections that belong to this hub, and never change their kind.
  const byId = new Map(hub.sections.map((s) => [s.id, s]));
  const updates = [];
  for (const section of input.sections ?? []) {
    const existing = byId.get(section.id);
    if (!existing) continue;
    if (
      !section.content ||
      typeof section.content !== "object" ||
      Array.isArray(section.content)
    ) {
      return { ok: false, error: "Section content is not valid." };
    }
    updates.push(
      prisma.brandSection.update({
        where: { id: existing.id },
        data: {
          title: String(section.title ?? existing.title).trim() || existing.title,
          content: JSON.stringify(section.content),
        },
      }),
    );
  }

  await prisma.$transaction([
    prisma.brandHub.update({
      where: { id: hub.id },
      data: { title, coverImageUrl, status },
    }),
    ...updates,
  ]);

  revalidatePath("/brand-hub");
  revalidatePath(`/brand-hub/${hub.slug}`);
  return { ok: true };
}
