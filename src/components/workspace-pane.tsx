import Link from "next/link";
import { setWorkspace } from "@/app/(studio)/workspace-actions";
import { colorFor, initials } from "@/lib/ui";

type WorkspaceClient = { id: string; name: string; open: number };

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
      className="flex w-[52px] shrink-0 flex-col items-center gap-1.5 border-r border-hairline bg-rail py-3 z-30"
    >
      <Link
        href="/dashboard"
        title="PursuitStudio"
        className="mb-3 flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#F4F4F6] text-canvas hover:scale-105 transition-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/pursuit-icon.svg" alt="PursuitStudio" width={16} height={16} />
      </Link>

      <div className="mb-3 h-px w-5 bg-hairline" />

      <div className="flex flex-1 w-full flex-col items-center gap-2.5 overflow-y-auto py-0.5">
        <RailButton
          id=""
          label="All clients"
          tile={
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-surface border border-hairline-light text-text-secondary">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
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
                className="flex h-8 w-8 items-center justify-center rounded-[9px] text-[11px] font-semibold text-white"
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
        className="mt-2 flex h-8 w-8 items-center justify-center rounded-[9px] border border-dashed border-hairline-light text-text-secondary hover:text-text-primary hover:border-text-secondary transition-colors"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </Link>

      <Link
        href="/settings"
        title="Studio Settings"
        className="mt-2 flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#141418] border border-hairline hover:border-hairline-light text-text-secondary hover:text-text-primary transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06-.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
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
          className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r bg-[#F4F4F6]"
        />
      ) : null}
      <button
        type="submit"
        title={label}
        aria-label={label}
        aria-current={active ? "true" : undefined}
        className={`relative flex h-10 w-10 items-center justify-center rounded-[9px] transition-all ${
          active
            ? "bg-surface ring-2 ring-[#F4F4F6]/60"
            : "hover:bg-surface/60"
        }`}
      >
        {tile}
        {count > 0 ? (
          <span className="absolute -right-1 -top-1 min-w-[16px] rounded-full bg-[#F4F4F6] px-1 text-center text-[9px] font-semibold leading-4 text-canvas">
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </button>
    </form>
  );
}
