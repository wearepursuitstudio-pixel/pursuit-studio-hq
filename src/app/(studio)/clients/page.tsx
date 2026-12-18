import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createClient } from "./actions";

export default async function ClientsPage() {
  const session = await auth();
  const studioId = session?.user?.studioId as string;
  const clients = await prisma.client.findMany({
    where: { studioId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { projects: true } } },
  });

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold tracking-tight mb-6">Clients</h1>

      <form action={createClient} className="mb-8 rounded-lg border border-black/10 dark:border-white/10 p-4 space-y-3 max-w-xl">
        <div className="font-medium text-sm">Add a client</div>
        <input
          name="name"
          placeholder="Client name *"
          required
          className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
        />
        <input
          name="contact"
          placeholder="Contact person"
          className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
        />
        <textarea
          name="notes"
          placeholder="Notes"
          rows={2}
          className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-[var(--brand,#FC3E1C)] px-4 py-2 text-sm text-white"
        >
          Add client
        </button>
      </form>

      {clients.length === 0 ? (
        <p className="text-sm text-zinc-500">No clients yet.</p>
      ) : (
        <ul className="divide-y divide-black/10 dark:divide-white/10 rounded-lg border border-black/10 dark:border-white/10">
          {clients.map((c) => (
            <li key={c.id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-zinc-500">
                  {c.contact ? `${c.contact} · ` : ""}
                  {c.email ?? "no email"}
                </div>
              </div>
              <div className="text-xs text-zinc-500">
                {c._count.projects} project{c._count.projects === 1 ? "" : "s"}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
