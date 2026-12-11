export const authConfig = {
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.numericId = user.numericId;
        token.accountType = user.accountType;
        token.peran = user.peran;
        token.nama = user.nama;
        token.username = user.username;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id;
        session.user.numericId = token.numericId;
        session.user.accountType = token.accountType;
        session.user.peran = token.peran;
        session.user.nama = token.nama;
        session.user.username = token.username;
      }
      return session;
    },
  },
  providers: [],
};
