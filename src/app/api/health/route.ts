import { NextResponse } from "next/server";

// Small diagnostic endpoint. It reports only yes/no flags, never values.
export async function GET() {
  const db = process.env.DATABASE_URL ?? "";
  return NextResponse.json({
    ok: true,
    authSecret: Boolean(process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET),
    authUrl: Boolean(process.env.AUTH_URL ?? process.env.NEXTAUTH_URL),
    dbUrl: Boolean(db),
    dbIsPostgres: db.startsWith("postgres"),
    googleKeys: Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET),
    vercel: Boolean(process.env.VERCEL),
  });
}
