import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: process.env.AUTH_TRUST_HOST === "true",
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  providers: [Credentials({
    credentials: { email: {}, password: {} },
    async authorize(raw) {
      const parsed = z.object({ email: z.email(), password: z.string().min(1).max(72) }).safeParse(raw);
      if (!parsed.success) return null;
      const email = parsed.data.email.toLowerCase();
      const user = await db.user.findUnique({ where: { email } });
      const valid = await compare(parsed.data.password, user?.password ?? "$2b$12$x.M/R.ZM5ZQ93tU6HEIF.e8XGiLjjQel6ntwP4vD.Zmk/aE0duV5W");
      if (!user || user.deletedAt || !valid) return null;
      return { id: user.id, name: user.name, email: user.email, role: user.role, sessionVersion: user.sessionVersion };
    }
  })],
  callbacks: {
    jwt({ token, user }) { if (user) { token.id = user.id; token.role = user.role; token.sessionVersion = user.sessionVersion; } return token; },
    async session({ session, token }) {
      const user = await db.user.findUnique({ where: { id: token.id as string }, select: { id: true, name: true, email: true, role: true, sessionVersion: true, deletedAt: true } });
      if (!user || user.deletedAt || user.sessionVersion !== token.sessionVersion) return { ...session, user: undefined } as unknown as typeof session;
      session.user = { ...session.user, id: user.id, name: user.name, email: user.email, role: user.role, sessionVersion: user.sessionVersion };
      return session;
    }
  }
});
