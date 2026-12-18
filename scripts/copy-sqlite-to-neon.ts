// One-off copy: reads local prisma/dev.db (SQLite) and writes all rows to the
// Postgres database in DATABASE_URL. Safe to run again (it replaces the rows).
// Run: bun scripts/copy-sqlite-to-neon.ts
import { Database } from "bun:sqlite";
import { PrismaClient } from "@prisma/client";

const sqlite = new Database("prisma/dev.db", { readonly: true });
const prisma = new PrismaClient();

const date = (v: number | null) => (v == null ? null : new Date(v));

async function main() {
  const studios = sqlite.query("select * from Studio").all() as any[];
  const clients = sqlite.query("select * from Client").all() as any[];
  const users = sqlite.query("select * from User").all() as any[];
  const projects = sqlite.query("select * from Project").all() as any[];
  const tasks = sqlite.query("select * from Task").all() as any[];
  const hubs = sqlite.query("select * from BrandHub").all() as any[];
  const sections = sqlite.query("select * from BrandSection").all() as any[];

  // Replace in reverse dependency order.
  await prisma.brandSection.deleteMany();
  await prisma.brandHub.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
  await prisma.client.deleteMany();
  await prisma.studio.deleteMany();

  for (const s of studios) {
    await prisma.studio.create({
      data: {
        id: s.id, name: s.name, logoUrl: s.logoUrl, color: s.color,
        currency: s.currency, createdAt: date(s.createdAt)!, updatedAt: date(s.updatedAt)!,
      },
    });
  }
  for (const c of clients) {
    await prisma.client.create({
      data: {
        id: c.id, name: c.name, contact: c.contact, email: c.email, notes: c.notes,
        studioId: c.studioId, createdAt: date(c.createdAt)!, updatedAt: date(c.updatedAt)!,
      },
    });
  }
  for (const u of users) {
    await prisma.user.create({
      data: {
        id: u.id, email: u.email, name: u.name, passwordHash: u.passwordHash,
        role: u.role, avatarUrl: u.avatarUrl, studioId: u.studioId,
        createdAt: date(u.createdAt)!, updatedAt: date(u.updatedAt)!,
      },
    });
  }
  for (const p of projects) {
    await prisma.project.create({
      data: {
        id: p.id, name: p.name, description: p.description, status: p.status,
        startDate: date(p.startDate), dueDate: date(p.dueDate),
        clientId: p.clientId, studioId: p.studioId,
        createdAt: date(p.createdAt)!, updatedAt: date(p.updatedAt)!,
      },
    });
  }
  for (const t of tasks) {
    await prisma.task.create({
      data: {
        id: t.id, title: t.title, status: t.status, dueDate: date(t.dueDate),
        projectId: t.projectId, assigneeId: t.assigneeId,
        createdAt: date(t.createdAt)!, updatedAt: date(t.updatedAt)!,
      },
    });
  }
  for (const h of hubs) {
    await prisma.brandHub.create({
      data: {
        id: h.id, title: h.title, slug: h.slug, status: h.status,
        coverImageUrl: h.coverImageUrl, clientId: h.clientId, studioId: h.studioId,
        createdAt: date(h.createdAt)!, updatedAt: date(h.updatedAt)!,
      },
    });
  }
  for (const s of sections) {
    await prisma.brandSection.create({
      data: {
        id: s.id, hubId: s.hubId, kind: s.kind, title: s.title,
        position: s.position, content: s.content,
        createdAt: date(s.createdAt)!, updatedAt: date(s.updatedAt)!,
      },
    });
  }

  const counts = {
    studios: await prisma.studio.count(),
    clients: await prisma.client.count(),
    users: await prisma.user.count(),
    projects: await prisma.project.count(),
    tasks: await prisma.task.count(),
    hubs: await prisma.brandHub.count(),
    sections: await prisma.brandSection.count(),
  };
  console.log("Copied:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
