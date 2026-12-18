import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updateStudio } from "./actions";

export default async function SettingsPage() {
  const session = await auth();
  const studioId = session?.user?.studioId as string;
  const studio = await prisma.studio.findUnique({ where: { id: studioId } });
  if (!studio) return null;

  return (
    <div className="p-8 max-w-xl">
      <h1 className="text-2xl font-semibold tracking-tight mb-6">Studio settings</h1>
      <form action={updateStudio} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Studio name</label>
          <input
            name="name"
            defaultValue={studio.name}
            required
            className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Brand colour</label>
          <input
            name="color"
            type="color"
            defaultValue={studio.color}
            className="h-10 w-20 rounded-md border border-black/10 dark:border-white/10 bg-transparent"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Currency</label>
          <input
            value={studio.currency}
            disabled
            className="w-full rounded-md border border-black/10 dark:border-white/10 bg-transparent px-3 py-2 text-sm opacity-60"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-[var(--brand,#FC3E1C)] px-4 py-2 text-sm text-white"
        >
          Save
        </button>
      </form>
      <div className="mt-8 text-xs text-zinc-500">
        Signed in as {session?.user?.email} ({session?.user?.role}).
      </div>
    </div>
  );
}
