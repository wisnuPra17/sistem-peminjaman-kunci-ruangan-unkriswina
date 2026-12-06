// src/auth.js
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { loginSchema } from "@/validations/auth.schema";
import { authService } from "@/services/auth.service";

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Akun Kampus Unkriswina Sumba",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        return await authService.authenticate(
          parsed.data.username,
          parsed.data.password,
        );
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const resolvedId = Number(user.numericId ?? user.id);
        token.id = String(resolvedId);
        token.numericId = resolvedId;
        token.accountType = user.accountType;
        token.peran = user.peran;
        token.nama = user.nama;
        token.email = user.email;
        token.username = user.username;
        token.no_hp = user.no_hp;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        const resolvedId = Number(token.numericId ?? token.id ?? token.sub);
        session.user.id = String(resolvedId);
        session.user.numericId = Number.isNaN(resolvedId) ? null : resolvedId;
        session.user.accountType = token.accountType;
        session.user.peran = token.peran;
        session.user.nama = token.nama;
        session.user.email = token.email;
        session.user.username = token.username;
        session.user.no_hp = token.no_hp;
      }
      return session;
    },
  },
});
