import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getActiveClient } from "@/lib/workspace";
import { colorFor } from "@/lib/ui";
import { setWorkspace } from "@/app/(studio)/workspace-actions";
import { HomeTasks, type HomeTaskGroup } from "@/components/home-tasks";
import {
  createSeedEvents,
  dateKey,
  eventStartDate,
  formatRange,
  parseDateKey,
} from "@/lib/calendar";

export default async function HomePage() {
  const session = await auth();
  const studioId = session?.user?.studioId as string;
  const userId = session?.user?.id as string;
  const workspace = await getActiveClient(studioId);
  const projectWhere = {
    studioId,
    ...(workspace ? { clientId: workspace.id } : {}),
  };

  const [studio, clientCount, activeProjectCount, openTasks, clients] =
    await Promise.all([
      prisma.studio.findUnique({
        where: { id: studioId },
        select: { name: true },
      }),
      prisma.client.count({ where: { studioId } }),
      prisma.project.count({
        where: { ...projectWhere, status: "ACTIVE" },
      }),
      prisma.task.findMany({
        where: { project: projectWhere, status: { not: "DONE" } },
        orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          title: true,
          dueDate: true,
          assigneeId: true,
          project: {
            select: { name: true, client: { select: { name: true } } },
          },
        },
      }),
      prisma.client.findMany({
        where: { studioId },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          projects: {
            where: { status: "ACTIVE" },
            orderBy: { updatedAt: "desc" },
            select: { name: true },
          },
        },
      }),
    ]);

  const now = new Date();
  const todayKey = dateKey(now);
  const helloName = workspace?.name ?? studio?.name ?? "PursuitStudio";

  // "Waiting on you": open tasks that are unassigned or assigned to me.
  const waitingOnYou = openTasks.filter(
    (t) => t.assigneeId === null || t.assigneeId === userId,
  ).length;

  // No invoices yet, so unpaid stays at zero.
  const unpaid = 0;

  // Open tasks grouped by due date, at most 6 shown.
  const bucketOrder = ["Overdue", "Today", "Upcoming", "No date"] as const;
  const buckets: Record<(typeof bucketOrder)[number], HomeTaskGroup["tasks"]> =
    { Overdue: [], Today: [], Upcoming: [], "No date": [] };
  for (const t of openTasks) {
    let group: (typeof bucketOrder)[number] = "No date";
    if (t.dueDate) {
      const k = dateKey(t.dueDate);
      if (k < todayKey) group = "Overdue";
      else if (k === todayKey) group = "Today";
      else group = "Upcoming";
    }
    buckets[group].push({
      id: t.id,
      title: t.title,
      clientName: t.project.client.name,
    });
  }
  let remaining = 6;
  const taskGroups: HomeTaskGroup[] = [];
  for (const label of bucketOrder) {
    if (remaining <= 0) break;
    const list = buckets[label].slice(0, remaining);
    if (list.length > 0) {
      taskGroups.push({ label, tasks: list });
      remaining -= list.length;
    }
  }

  const upcomingEvents = createSeedEvents(now)
    .filter(
      (e) => !e.hidden && eventStartDate(e).getTime() >= now.getTime(),
    )
    .sort((a, b) => eventStartDate(a).getTime() - eventStartDate(b).getTime())
    .slice(0, 3);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white dark:bg-zinc-950">
      {/* Top header bar */}
      <header className="z-10 flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-black/10 px-4 sm:px-6 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-zinc-500"
          >
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <h1 className="text-[14px] font-medium tracking-tight">Home</h1>
        </div>

        <Link
          href="/calendar"
          className="flex items-center gap-1.5 rounded-[8px] border border-black/10 bg-zinc-50 px-2.5 py-1.5 text-[12px] text-zinc-600 transition-colors hover:text-zinc-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span>Open calendar</span>
        </Link>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto flex min-h-full max-w-[1360px] flex-col justify-between pb-6">
          <div>
            {/* Greeting */}
            <div className="mb-5">
              <div className="mb-1 text-[12px] text-zinc-500">
                {now.toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </div>
              <h2 className="text-[22px] font-semibold tracking-tight sm:text-[24px]">
                Welcome to your HQ, {helloName}
              </h2>
            </div>

            {/* KPI strip */}
            <div className="mb-4 grid grid-cols-2 gap-6 rounded-[14px] border border-black/10 bg-zinc-50/60 px-5 py-4 sm:px-7 md:grid-cols-4 dark:border-white/10 dark:bg-white/[0.02]">
              <div>
                <div className="mb-1.5 text-[12px] text-zinc-500">Active clients</div>
                <div className="text-[22px] font-semibold tracking-tight">
                  {clientCount}
                </div>
              </div>
              <div>
                <div className="mb-1.5 text-[12px] text-zinc-500">
                  Open sprints
                </div>
                <div className="text-[22px] font-semibold tracking-tight">
                  {activeProjectCount}
                </div>
              </div>
              <div>
                <div className="mb-1.5 text-[12px] text-zinc-500">
                  Waiting on review
                </div>
                <div className="text-[22px] font-semibold tracking-tight">
                  {waitingOnYou}
                </div>
              </div>
              <div>
                <div className="mb-1.5 text-[12px] text-zinc-500">Unpaid retainers</div>
                <div className="text-[22px] font-semibold tracking-tight">
                  {`R ${unpaid.toLocaleString("en-ZA")}`}
                </div>
              </div>
            </div>

            {/* Tasks + Calendar cards */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <section className="flex min-h-[300px] flex-col rounded-[14px] border border-black/10 bg-zinc-50/60 p-5 dark:border-white/10 dark:bg-white/[0.02]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[13.5px] font-semibold">Tasks</h3>
                  <Link
                    href="/tasks"
                    title="Open Tasks"
                    aria-label="Open Tasks"
                    className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-black/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-zinc-100"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="7" y1="17" x2="17" y2="7" />
                      <polyline points="7 7 17 7 17 17" />
                    </svg>
                  </Link>
                </div>
                <HomeTasks groups={taskGroups} />
              </section>

              <section className="flex min-h-[300px] flex-col rounded-[14px] border border-black/10 bg-zinc-50/60 p-5 dark:border-white/10 dark:bg-white/[0.02]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-[13.5px] font-semibold">Calendar</h3>
                  <Link
                    href="/calendar"
                    title="Open Full Calendar"
                    aria-label="Open Full Calendar"
                    className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-black/5 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-zinc-100"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="7" y1="17" x2="17" y2="7" />
                      <polyline points="7 7 17 7 17 17" />
                    </svg>
                  </Link>
                </div>

                {upcomingEvents.length === 0 ? (
                  <div className="flex items-center gap-2 py-1 text-[12.5px] text-zinc-500">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="text-zinc-400"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                    <span>Nothing coming up</span>
                  </div>
                ) : (
                  <>
                    <div className="mb-2 text-[11.5px] text-zinc-500">
                      Today &amp; Upcoming
                    </div>
                    <div className="space-y-2">
                      {upcomingEvents.map((ev) => (
                        <Link
                          key={ev.id}
                          href="/calendar"
                          className="flex items-center justify-between gap-3 rounded-[10px] border border-black/[0.06] bg-white px-3.5 py-2.5 transition-colors hover:bg-zinc-100 dark:border-white/[0.07] dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[12.5px] font-medium">
                              {ev.title}
                            </div>
                            <div className="mt-0.5 truncate text-[11px] text-zinc-500">
                              {parseDateKey(ev.date).toLocaleDateString(
                                "en-GB",
                                {
                                  weekday: "short",
                                  day: "numeric",
                                  month: "short",
                                },
                              )}{" "}
                              &middot; {formatRange(ev.startHour, ev.duration)}
                            </div>
                          </div>
                          <span className="text-[11px] text-zinc-400">
                            &rarr;
                          </span>
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </section>
            </div>
          </div>

          {/* Clients */}
          <section className="mt-10 pt-4">
            {clients.length === 0 ? (
              <div className="mx-auto flex max-w-md flex-col items-center text-center">
                <div className="mb-2.5 flex items-center gap-1.5 text-[12px] text-zinc-500">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>Clients</span>
                </div>
                <h3 className="mb-2 text-[18px] font-semibold tracking-tight">
                  Run each client from first call to handover
                </h3>
                <p className="mb-5 max-w-sm text-[12.5px] leading-relaxed text-zinc-500">
                  Each client gets a project that follows your process and a
                  room of their own. Home shows where each one stands.
                </p>
                <Link
                  href="/clients"
                  className="flex items-center gap-1.5 rounded-[9px] bg-zinc-900 px-4 py-2 text-[12.5px] font-semibold text-white shadow-xs transition-all hover:opacity-90 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span>New client</span>
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[12.5px] font-medium text-zinc-500">
                    <span>Active Client Rooms</span>
                    <span className="rounded border border-black/10 bg-zinc-50 px-1.5 py-0.5 text-[11px] text-zinc-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100">
                      {clients.length}
                    </span>
                  </div>
                  <Link
                    href="/clients"
                    className="flex items-center gap-1.5 rounded-[8px] bg-zinc-900 px-3 py-1.5 text-[12px] font-semibold text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span>New client</span>
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {clients.map((c) => {
                    const active = workspace?.id === c.id;
                    return (
                      <form key={c.id} action={setWorkspace}>
                        <input type="hidden" name="clientId" value={c.id} />
                        <button
                          type="submit"
                          title={`Open ${c.name} workspace`}
                          className={`w-full rounded-[12px] border p-4 text-left transition-colors ${
                            active
                              ? "border-[var(--brand,#FC3E1C)]/60 bg-[var(--brand,#FC3E1C)]/[0.04]"
                              : "border-black/10 bg-zinc-50/60 hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-white/[0.05]"
                          }`}
                        >
                          <div className="mb-2.5 flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: colorFor(c.name) }}
                              />
                              <span className="truncate text-[13px] font-semibold">
                                {c.name}
                              </span>
                            </div>
                            <span className="shrink-0 text-[11px] text-zinc-500">
                              {c.projects.length > 0
                                ? `${c.projects.length} active`
                                : "New"}
                            </span>
                          </div>
                          <div className="truncate text-[11.5px] text-zinc-500">
                            {c.projects[0]?.name ?? "No active project yet"}
                          </div>
                          <div className="mt-2 inline-block rounded bg-black/[0.05] px-2 py-0.5 text-[10.5px] dark:bg-white/10">
                            Brand identity
                          </div>
                        </button>
                      </form>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
