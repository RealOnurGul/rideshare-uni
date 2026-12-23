import { NextAuthOptions } from "next-auth";
import type { Adapter } from "next-auth/adapters";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import { DEMO_VISITOR_ID, isDemoId } from "./demo";

const adapter = PrismaAdapter(prisma) as Adapter;

export const authOptions: NextAuthOptions = {
 adapter: {
 ...adapter,
 // When someone signs in with Google while already signed in, NextAuth links Google
 // to the current user. A demo visitor must get their own account instead.
 getUser: async (id) => (isDemoId(id) ? null : adapter.getUser!(id)),
 },
 providers: [
 GoogleProvider({
 clientId: process.env.GOOGLE_CLIENT_ID!,
 clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
 }),
 // Look around as a made-up person, no account needed. src/proxy.ts makes it read-only.
 CredentialsProvider({
 id: "demo",
 name: "Demo",
 credentials: {},
 authorize: () =>
 prisma.user.findUnique({
 where: { id: DEMO_VISITOR_ID },
 select: { id: true, name: true, email: true, image: true },
 }),
 }),
 ],
 callbacks: {
 async signIn() {
 return true;
 },
 async jwt({ token, user, account, profile }) {
 if (account && user) {
 token.sub = user.id;
 token.picture = user.image;
 token.name = user.name;
 token.email = user.email;
 }
 if (profile) {
 token.picture = (profile as { picture?: string }).picture || token.picture;
 }
 return token;
 },
 async session({ session, token }) {
 if (session.user) {
 session.user.id = token.sub as string;
 session.user.image = token.picture as string | null;
 session.user.name = token.name as string | null;
 session.user.email = token.email as string | null;

 session.user.isDemo = isDemoId(token.sub);

 if (token.sub) {
 const dbUser = await prisma.user.findUnique({
 where: { id: token.sub },
 select: { university: true, image: true },
 });

 if (dbUser) {
 session.user.university = dbUser.university;
 session.user.image = dbUser.image || (token.picture as string | null);
 } else {
 // The account was deleted, so a session left on another device no longer counts.
 session.user = { id: "" };
 }
 }
 }
 return session;
 },
 },
 pages: {
 signIn: "/auth/signin",
 error: "/auth/error",
 },
 session: {
 strategy: "jwt",
 },
};
