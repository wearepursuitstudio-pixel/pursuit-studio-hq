import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Only enable Google login when both keys are set. Empty keys must not break
// the rest of the auth setup.
const googleEnabled = Boolean(
  process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
);

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    ...(googleEnabled ? [Google] : []),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          include: { studio: true },
        });
        if (!user || !user.passwordHash) return null;
        const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!ok) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          studioId: user.studioId,
          studioName: user.studio.name,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;

      const email = user.email?.trim().toLowerCase();
      if (!email) return false;

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) return true;

      // Single-studio app: only known users may sign in, except for the
      // very first user, who sets up the studio.
      const userCount = await prisma.user.count();
      if (userCount > 0) return false;

      await prisma.studio.create({
        data: {
          name: "PursuitStudio",
          color: "#FC3E1C",
          currency: "ZAR",
          users: {
            create: {
              name: user.name ?? email,
              email,
              role: "OWNER",
            },
          },
        },
      });
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === "google") {
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email?.trim().toLowerCase() ?? "" },
            include: { studio: true },
          });
          if (dbUser) {
            token.sub = dbUser.id;
            token.role = dbUser.role;
            token.studioId = dbUser.studioId;
            token.studioName = dbUser.studio.name;
          }
        } else {
          token.role = (user as { role?: string }).role;
          token.studioId = (user as { studioId?: string }).studioId;
          token.studioName = (user as { studioName?: string }).studioName;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        (session.user as { role?: string }).role = token.role as string;
        (session.user as { studioId?: string }).studioId = token.studioId as string;
        (session.user as { studioName?: string }).studioName = token.studioName as string;
      }
      return session;
    },
  },
});
