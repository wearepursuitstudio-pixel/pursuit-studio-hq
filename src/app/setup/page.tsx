import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { setupStudio } from "./actions";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  const count = await prisma.user.count();
  if (count > 0) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-sm rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-black p-6 space-y-4">
        <div className="flex items-center gap-2">
          <img src="/brand/pursuit-icon.svg" alt="" width={28} height={28} />
          <span className="font-semibold">PursuitStudio HQ</span>
        </div>
        <h1 className="text-xl font-semibold">Set up your studio</h1>
        <form action={setupStudio} className="space-y-3">
          <input
            name="studioName"
            required
            placeholder="Studio name"
            defaultValue="PursuitStudio"
            className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
          />
          <input
            name="name"
            required
            placeholder="Your name"
            className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
          />
          <input
            name="email"
            type="email"
            required
            placeholder="Your email"
            className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
          />
          <input
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="Password (min 8)"
            className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-md bg-[var(--brand,#FC3E1C)] px-4 py-2 text-sm text-white"
          >
            Create studio
          </button>
        </form>
      </div>
    </div>
  );
}
