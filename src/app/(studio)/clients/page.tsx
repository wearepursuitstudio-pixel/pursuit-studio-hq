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
    <div className="flex-1 overflow-auto bg-canvas dotted-bg px-4 sm:px-7 py-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-semibold tracking-tight text-textPrimary">
          Client Rooms
        </h1>
        <span className="text-[12px] text-textMuted">
          {clients.length} client{clients.length === 1 ? "" : "s"}
        </span>
      </div>

      <form
        action={createClient}
        className="mb-8 max-w-xl space-y-3 rounded-[12px] border border-hairline bg-surface p-4"
      >
        <div className="text-[13px] font-medium text-textPrimary">
          Add a client
        </div>
        <input
          name="name"
          placeholder="Client name *"
          required
          className="w-full rounded-[8px] border border-hairlineLight bg-[#121216] px-3 py-2 text-sm text-textPrimary outline-none placeholder:text-textMuted"
        />
        <input
          name="contact"
          placeholder="Contact person"
          className="w-full rounded-[8px] border border-hairlineLight bg-[#121216] px-3 py-2 text-sm text-textPrimary outline-none placeholder:text-textMuted"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          className="w-full rounded-[8px] border border-hairlineLight bg-[#121216] px-3 py-2 text-sm text-textPrimary outline-none placeholder:text-textMuted"
        />
        <textarea
          name="notes"
          placeholder="Notes"
          rows={2}
          className="w-full rounded-[8px] border border-hairlineLight bg-[#121216] px-3 py-2 text-sm text-textPrimary outline-none placeholder:text-textMuted"
        />
        <button
          type="submit"
          className="rounded-[8px] bg-white px-4 py-2 text-sm font-semibold text-canvas"
        >
          Add client
        </button>
      </form>

      {clients.length === 0 ? (
        <p className="text-sm text-textMuted">No clients yet.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((c) => (
            <div
              key={c.id}
              className="rounded-[12px] border border-hairline bg-surface p-4"
            >
              <div className="mb-2 flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#1C1C22] border border-[#2C2C35] text-[11px] font-black text-textPrimary">
                  {c.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-semibold text-textPrimary">
                    {c.name}
                  </div>
                  <div className="truncate text-[11.5px] text-textMuted">
                    {c.contact ? `${c.contact} · ` : ""}
                    {c.email ?? "no email"}
                  </div>
                </div>
              </div>
              <div className="text-[11.5px] text-textSecondary">
                {c._count.projects} project{c._count.projects === 1 ? "" : "s"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
