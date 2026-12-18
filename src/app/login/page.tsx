import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-sm rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-black p-6 space-y-4">
        <div className="flex items-center gap-2">
          <img src="/brand/pursuit-icon.svg" alt="" width={28} height={28} />
          <span className="font-semibold">PursuitStudio HQ</span>
        </div>
        <h1 className="text-xl font-semibold">Sign in</h1>
        <Suspense fallback={<div className="text-sm text-zinc-500">Loading...</div>}>
          <LoginForm googleEnabled={googleEnabled} />
        </Suspense>
        <p className="text-xs text-zinc-500">
          First time?{" "}
          <a href="/setup" className="underline">
            Set up your studio
          </a>
        </p>
      </div>
    </div>
  );
}
