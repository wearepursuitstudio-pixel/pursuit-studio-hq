import Link from "next/link";
import { setWorkspace } from "@/app/(studio)/workspace-actions";
import { colorFor, initials } from "@/lib/ui";

type WorkspaceClient = { id: string; name: string; open: number };

/**
 * Far-left Client WorkSpace rail (54px). Sits left of the main navigation.
 * Switches the client workspace; numeric badges show open tasks per client.
 */
export function WorkspacePane({
  clients,
  activeId,
  totalOpen,
}: {
  clients: WorkspaceClient[];
  activeId: string | null;
  totalOpen: number;
}) {
  return (
    <aside
      aria-label="Client WorkSpace"
      className="flex w-[54px] shrink-0 flex-col items-center gap-1.5 border-r border-black/10 dark:border-white/10 bg-white dark:bg-black py-3"
    >
      <Link
        href="/dashboard"
        title="PursuitStudio"
        className="mb-1 flex h-9 w-9 items-center justify-center rounded-xl"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/pursuit-icon.svg" alt="PursuitStudio" width={26} height={26} />
      </Link>

      <div className="mb-1 h-px w-7 bg-black/10 dark:bg-white/10" />

      <div className="flex flex-1 w-full flex-col items-center gap-1.5 overflow-y-auto">
        <RailButton
          id=""
          label="All clients"
          tile={
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 dark:border-white/15 text-zinc-500">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
            </span>
          }
          active={activeId === null}
          count={totalOpen}
        />
        {clients.map((c) => (
          <RailButton
            key={c.id}
            id={c.id}
            label={c.name}
            tile={
              <span
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-semibold text-white"
                style={{ backgroundColor: colorFor(c.name) }}
              >
                {initials(c.name)}
              </span>
            }
            active={activeId === c.id}
            count={c.open}
          />
        ))}
      </div>

      <Link
        href="/clients"
        title="Add a client"
        aria-label="Add a client"
        className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-black/20 dark:border-white/20 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
      >
        +
      </Link>
    </aside>
  );
}

function RailButton({
  id,
  label,
  tile,
  active,
  count,
}: {
  id: string;
  label: string;
  tile: React.ReactNode;
  active: boolean;
  count: number;
}) {
  return (
    <form action={setWorkspace} className="relative flex w-full justify-center">
      <input type="hidden" name="clientId" value={id} />
      {active ? (
        <span
          aria-hidden="true"
          className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[var(--brand,#FC3E1C)]"
        />
      ) : null}
      <button
        type="submit"
        title={label}
        aria-label={label}
        aria-current={active ? "true" : undefined}
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
          active
            ? "bg-black/[0.06] dark:bg-white/10 ring-2 ring-[var(--brand,#FC3E1C)] ring-offset-2 ring-offset-white dark:ring-offset-black"
            : "hover:bg-black/5 dark:hover:bg-white/10"
        }`}
      >
        {tile}
        {count > 0 ? (
          <span className="absolute -right-1 -top-1 min-w-[16px] rounded-full bg-[var(--brand,#FC3E1C)] px-1 text-center text-[9px] font-semibold leading-4 text-white">
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </button>
    </form>
  );
}
