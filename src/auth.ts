import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { verifySsoToken, tryConsumeJti } from "@/lib/sso";
import { resolveAuthorization } from "@/lib/authorization";

class SsoTokenInvalidError extends CredentialsSignin {
  code = "sso_invalid";
}

class SsoTokenReusedError extends CredentialsSignin {
  code = "sso_reuso";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  // Self-hospedado atrás do proxy do Coolify (não é a Vercel) — sem isso,
  // o Auth.js rejeita o host recebido do reverse proxy em produção.
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (credentials) => {
        const email = credentials?.email;
        const password = credentials?.password;
        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
        if (!user) return null;

        const passwordMatches = await bcrypt.compare(
          password,
          user.passwordHash
        );
        if (!passwordMatches) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
    Credentials({
      id: "sso",
      name: "SSO",
      credentials: { token: {} },
      authorize: async (credentials) => {
        const token = credentials?.token;
        if (typeof token !== "string") throw new SsoTokenInvalidError();

        const claims = verifySsoToken(token);
        if (!claims) throw new SsoTokenInvalidError();

        const isNew = await tryConsumeJti(claims.jti, new Date(claims.exp * 1000));
        if (!isNew) throw new SsoTokenReusedError();

        const email = claims.sub.toLowerCase();
        let user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          const randomPassword = crypto.randomBytes(32).toString("hex");
          user = await prisma.user.create({
            data: {
              email,
              name: claims.name ?? email,
              passwordHash: await bcrypt.hash(randomPassword, 10),
            },
          });
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    authorized({ request, auth }) {
      return resolveAuthorization(request.nextUrl.pathname, !!auth?.user);
    },
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        session.user.role = token.role as "USER" | "ADMIN";
      }
      return session;
    },
  },
});
