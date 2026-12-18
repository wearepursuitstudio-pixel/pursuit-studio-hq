import Image from "next/image";
import Link from "next/link";
import { colorFor, initials } from "@/lib/ui";

const nav = [
  { href: "/dashboard", label: "Home" },
  { href: "/calendar", label: "Calendar" },
  { href: "/clients", label: "Clients" },
  { href: "/projects", label: "Projects" },
  { href: "/tasks", label: "Tasks" },
  { href: "/process", label: "Process" },
  { href: "/brand-hub", label: "Brand Hub" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar({ workspaceName }: { workspaceName: string | null }) {
  return (
    <aside className="w-[220px] shrink-0 border-r border-black/10 dark:border-white/10 bg-white dark:bg-black flex flex-col">
      <div className="flex items-center gap-2.5 px-4 py-5 border-b border-black/10 dark:border-white/10">
        {workspaceName ? (
          <>
            <span
              className="h-7 w-7 shrink-0 rounded-lg flex items-center justify-center text-[10px] font-semibold text-white"
              style={{ backgroundColor: colorFor(workspaceName) }}
            >
              {initials(workspaceName)}
            </span>
            <span className="truncate font-semibold tracking-tight">
              {workspaceName}
            </span>
          </>
        ) : (
          <>
            <Image src="/brand/pursuit-icon.svg" alt="" width={28} height={28} />
            <span className="font-semibold tracking-tight">PursuitStudio</span>
          </>
        )}
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block px-3 py-2 rounded-md text-sm hover:bg-black/5 dark:hover:bg-white/10"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <form action="/api/auth/signout" method="POST" className="px-3 py-4 border-t border-black/10 dark:border-white/10">
        <button
          type="submit"
          className="w-full text-left px-3 py-2 rounded-md text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
        >
          Sign out
        </button>
      </form>
    </aside>
  );
}
